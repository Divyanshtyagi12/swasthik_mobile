// Alert does nothing on the web. `action` is only shown in the apps.
export async function confirm(message: string, _action: string) {
  return window.confirm(message);
}
