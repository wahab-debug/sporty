import { environment } from '../../environments/environment';

/** Values of `winner_id`: null = not started, 0 = being played, -1 = draw, otherwise the winning team. */
export const DRAW = -1;

export interface TeamRef {
  teamid: number;
  Tname: string;
}

export function hasEnded(winnerId: number | null | undefined): boolean {
  return winnerId != null && winnerId !== 0;
}

export function resultText(
  winnerId: number | null | undefined,
  team1Id: number | null,
  team1Name: string,
  team2Name: string,
): string {
  if (winnerId == null) return 'Match not started';
  if (winnerId === 0) return 'Match is being played';
  if (winnerId === DRAW) return 'Match drawn';
  return 'Winner: ' + (winnerId === team1Id ? team1Name : team2Name);
}

/** Message to show for a failed request. */
export function errorText(err: any, fallback = 'Something went wrong. Please try again.'): string {
  if (err?.status === 0) return 'Could not reach the server. Please try again later.';
  if (typeof err?.error?.Message === 'string') return err.error.Message;
  return fallback;
}

/** Full address of a picture stored on the server. */
export function serverImage(path: string | null | undefined, folder = ''): string {
  if (!path) return '';
  const relative = path.replace(/\\/g, '/').replace(/^\/+/, '');
  return `${environment.serverUrl}/${folder ? folder + '/' : ''}${relative}`;
}

/** Local time without a zone, which is how the server stores and returns times. */
export function localDateTime(date = new Date()): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 19);
}

export function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** Problem with a chosen picture, or an empty string when it can be uploaded. */
export function imageProblem(file: File, maxMegabytes: number): string {
  if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
    return 'Choose a JPG, PNG, GIF or WebP picture.';
  }
  return file.size > maxMegabytes * 1024 * 1024 ? `The picture can be ${maxMegabytes} MB at most.` : '';
}
