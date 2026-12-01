import { Clipboard } from "@capacitor/clipboard";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

/** Copies text with the native clipboard and gives a short tap of feedback. */
export async function copyText(text: string): Promise<void> {
  await Clipboard.write({ string: text });
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // no vibrator or running in a desktop browser: copying still worked
  }
}
