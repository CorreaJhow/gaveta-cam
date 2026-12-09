using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace GavetaCam;

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        // duas instâncias escreveriam na mesma câmera
        using var single = new Mutex(true, "GavetaCamApp", out var first);
        if (!first) return;
        ApplicationConfiguration.Initialize();
        if (args.Contains("--teste")) TestPattern();
        else Application.Run(new MainForm());
    }

    // Quadros de teste sem celular: topo vermelho, base azul, quadrado verde à esquerda e uma barra andando
    static void TestPattern()
    {
        const int Width = 1280, Height = 720;
        using var camera = new VirtualCamera();
        var frame = Marshal.AllocHGlobal(Width * Height * 4);
        var pixels = new int[Width * Height];
        for (var n = 0; ; n++)
        {
            for (var row = 0; row < Height; row++)
            {
                var y = Height - 1 - row; // linha 0 do buffer é a de baixo
                for (var x = 0; x < Width; x++)
                {
                    var color = y < 360 ? 0x0000FF : 0xFF0000; // 0x00BBGGRR
                    if (x < 200 && y is > 260 and < 460) color = 0x00FF00;
                    if (Math.Abs(x - (200 + n * 8 % 1000)) < 10) color = 0xFFFFFF;
                    pixels[row * Width + x] = color | unchecked((int)0xFF000000);
                }
            }
            Marshal.Copy(pixels, 0, frame, pixels.Length);
            camera.Send(frame, Width, Height);
            Thread.Sleep(33);
        }
    }
}

sealed class MainForm : Form
{
    static readonly Uri Page = new(Environment.GetEnvironmentVariable("GAVETA_URL") ?? "https://gaveta-cam.vercel.app/app");

    readonly WebView2 web = new() { Dock = DockStyle.Fill };
    readonly VirtualCamera camera = new();
    CoreWebView2SharedBuffer? buffer;

    public MainForm()
    {
        Text = "Gaveta Cam";
        Icon = Icon.ExtractAssociatedIcon(Environment.ProcessPath!);
        ClientSize = new Size(900, 760);
        Controls.Add(web);
        Load += async (_, _) =>
        {
            try { await Start(); }
            catch (Exception e)
            {
                MessageBox.Show(e.Message, "Gaveta Cam");
                Close();
            }
        };
        FormClosed += (_, _) => camera.Dispose();
    }

    async Task Start()
    {
        var data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "gaveta-cam", "webview");
        // sem isso o Chromium reduz o ritmo quando a janela fica minimizada ou coberta
        var options = new CoreWebView2EnvironmentOptions("--disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows --autoplay-policy=no-user-gesture-required");
        var environment = await CoreWebView2Environment.CreateAsync(null, data, options);
        await web.EnsureCoreWebView2Async(environment);
        var core = web.CoreWebView2;

        using var script = new StreamReader(typeof(Program).Assembly.GetManifestResourceStream("bridge.js")!);
        await core.AddScriptToExecuteOnDocumentCreatedAsync(script.ReadToEnd());

        // arquivos do desfoque saem de dentro do app, no mesmo endereço da página
        var files = new Dictionary<string, string>
        {
            ["vision_bundle.mjs"] = "text/javascript",
            ["vision_wasm_internal.js"] = "text/javascript",
            ["vision_wasm_internal.wasm"] = "application/wasm",
            ["selfie_segmenter_landscape.tflite"] = "application/octet-stream",
        };
        var local = Page.GetLeftPart(UriPartial.Authority) + "/_gaveta/";
        core.AddWebResourceRequestedFilter(local + "*", CoreWebView2WebResourceContext.All);
        core.WebResourceRequested += (_, e) =>
        {
            if (!e.Request.Uri.StartsWith(local) || !files.TryGetValue(e.Request.Uri[local.Length..], out var type)) return;
            var file = File.OpenRead(Path.Combine(AppContext.BaseDirectory, "desfoque", e.Request.Uri[local.Length..]));
            e.Response = environment.CreateWebResourceResponse(file, 200, "OK", "Content-Type: " + type);
        };

        // só a página do Gaveta Cam recebe a memória; qualquer outro link abre no navegador
        core.NavigationStarting += (_, e) =>
        {
            if (!SameSite(e.Uri)) { e.Cancel = true; OpenInBrowser(e.Uri); }
        };
        core.NewWindowRequested += (_, e) => { e.Handled = true; OpenInBrowser(e.Uri); };
        core.NavigationCompleted += (_, e) =>
        {
            if (!e.IsSuccess || !SameSite(core.Source)) return;
            buffer?.Dispose();
            buffer = environment.CreateSharedBuffer(VirtualCamera.MaxBytes);
            core.PostSharedBufferToScript(buffer, CoreWebView2SharedBufferAccess.ReadWrite, null);
        };
        core.WebMessageReceived += (_, e) =>
        {
            if (!SameSite(e.Source) || buffer == null) return;
            var size = e.TryGetWebMessageAsString()?.Split('x');
            if (size is [var w, var h] && int.TryParse(w, out var width) && int.TryParse(h, out var height))
                camera.Send(buffer.Buffer, width, height);
            core.PostWebMessageAsString("ok");
        };
        core.Navigate(Page.AbsoluteUri);
    }

    static bool SameSite(string url) =>
        Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.GetLeftPart(UriPartial.Authority) == Page.GetLeftPart(UriPartial.Authority);

    static void OpenInBrowser(string url)
    {
        if (url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(url) { UseShellExecute = true });
    }
}
