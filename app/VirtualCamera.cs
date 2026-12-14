using System.IO.MemoryMappedFiles;

namespace GavetaCam;

/// <summary>
/// Entrega quadros ao filtro DirectShow do UnityCapture (protocolo de Source/shared.inl).
/// Quadro: RGBA 8 bits, linhas de baixo para cima.
/// </summary>
sealed class VirtualCamera : IDisposable
{
    public const int MaxBytes = 1920 * 1080 * 4;
    const int HeaderBytes = 32, TimeoutMs = 1000, ResizeLinear = 1;

    // o filtro liga o "Want" a cada quadro que pede; o resto é criado por ele quando um programa abre a câmera
    readonly EventWaitHandle want = new(false, EventResetMode.AutoReset, "UnityCapture_Want");
    Mutex? mutex;
    EventWaitHandle? sent;
    long askedAt;
    MemoryMappedFile? file;
    MemoryMappedViewAccessor? view;

    bool Open()
    {
        if (view != null) return true;
        if (mutex == null && !Mutex.TryOpenExisting("UnityCapture_Mutx", out mutex)) return false;
        if (sent == null && !EventWaitHandle.TryOpenExisting("UnityCapture_Sent", out sent)) return false;
        try { file ??= MemoryMappedFile.OpenExisting("UnityCapture_Data", MemoryMappedFileRights.ReadWrite); }
        catch (FileNotFoundException) { return false; }
        view = file.CreateViewAccessor();
        return true;
    }

    /// <returns>false enquanto nenhum programa está lendo a câmera.</returns>
    public unsafe bool Send(IntPtr rgba, int width, int height)
    {
        if (width <= 0 || height <= 0 || (long)width * height * 4 > MaxBytes) return false;
        var bytes = width * height * 4;
        if (!Open()) return false;
        try { if (!mutex!.WaitOne(100)) return false; }
        catch (AbandonedMutexException) { } // o leitor morreu com a trava: ela agora é nossa
        try
        {
            if (view!.ReadUInt32(0) < bytes) return false;
            int[] header = [width, height, width, 0 /* UINT8 */, ResizeLinear, 0 /* sem espelho */, TimeoutMs];
            view.WriteArray(4, header, 0, header.Length);
            byte* target = null;
            view.SafeMemoryMappedViewHandle.AcquirePointer(ref target);
            try { Buffer.MemoryCopy((void*)rgba, target + HeaderBytes, bytes, bytes); }
            finally { view.SafeMemoryMappedViewHandle.ReleasePointer(); }
        }
        finally { mutex!.ReleaseMutex(); }
        sent!.Set();
        if (want.WaitOne(0)) askedAt = Environment.TickCount64;
        return askedAt != 0 && Environment.TickCount64 - askedAt < 2000;
    }

    public void Dispose()
    {
        view?.Dispose();
        file?.Dispose();
        sent?.Dispose();
        mutex?.Dispose();
        want.Dispose();
    }
}
