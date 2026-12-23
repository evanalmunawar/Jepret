export interface RenderOptions {
  /** File HTML, folder berisi index.html, atau URL http(s) */
  input: string;
  /** Berakhiran .png, .jpg, .jpeg, atau .pdf */
  output: string;
  width?: number;
  height?: number;
  scale?: number;
  /** Hanya untuk gambar */
  fullPage?: boolean;
  /** Selector CSS yang ditunggu sebelum render */
  waitFor?: string;
  /** Jeda tambahan, milidetik */
  delay?: number;
  timeout?: number;
}
export function render(options: RenderOptions): Promise<{ output: string; format: 'png' | 'jpeg' | 'pdf' }>;
