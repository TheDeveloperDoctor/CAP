export class Clipboard {
  public static async copy(text: string): Promise<boolean> {
    if (!text) return false;
    return Clipboard.tryNative(text).catch(() => Clipboard.legacyCopy(text));
  }

  private static async tryNative(text: string): Promise<boolean> {
    if (!navigator.clipboard) throw new Error('clipboard-unavailable');
    await navigator.clipboard.writeText(text);
    return true;
  }

  private static legacyCopy(text: string): boolean {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  }
}
