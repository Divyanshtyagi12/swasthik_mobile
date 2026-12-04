// Prints the HTML on its own, without the page around it.
export async function printHtml(html: string) {
  const frame = document.createElement('iframe');

  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
  frame.srcdoc = html;

  const loaded = new Promise((resolve) => {
    frame.onload = resolve;
  });

  document.body.appendChild(frame);

  await loaded;

  const view = frame.contentWindow;

  if (!view) {
    throw new Error('Could not open the print window');
  }

  view.addEventListener('afterprint', () => setTimeout(() => frame.remove()));
  view.print();
}
