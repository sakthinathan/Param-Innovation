#!/usr/bin/env python3
"""
Generates natural Indian-accented English voice-overs (gTTS en-IN -> 16-bit PCM .wav)
plus offline BGM and SFX .wav files for DNA LAB.
"""

import json
import math
import struct
import subprocess
import time
import wave
from pathlib import Path
from gtts import gTTS

ROOT = Path('/Users/sakthi/.gemini/antigravity/scratch/dna-lab/src/assets/audio')
VO_DIR = ROOT / 'vo'
BGM_DIR = ROOT / 'bgm'
SFX_DIR = ROOT / 'sfx'
MANIFEST_PATH = Path('/Users/sakthi/.gemini/antigravity/scratch/dna-lab/src/data/audio_manifest.json')

for d in (VO_DIR, BGM_DIR, SFX_DIR):
    d.mkdir(parents=True, exist_ok=True)
    for old in list(d.glob('*.m4a')) + list(d.glob('*.mp3')):
        old.unlink()

VO_LINES = [
    ("vo_s2_01", "WATTSON", "Namaste and welcome, future scientists! I am Professor Wattson, and this is my magnificent DNA Lab!"),
    ("vo_s2_02", "B.I.T.", "And I am B.I.T., Biological Intelligence Technician. Someone has to keep the Professor's wild ideas grounded."),
    ("vo_s2_03", "WATTSON", "Inside every living cell is DNA, nature's tiny instruction manual! It guides how a creature grows, looks, and functions."),
    ("vo_s2_04", "WATTSON", "So today I ask: what if we borrow a bird's DNA to fly? Science doesn't say impossible. It says, let's investigate!"),
    ("vo_s3_01", "B.I.T.", "Professor, please remember that real genetics does not work like a kitchen blender."),
    ("vo_s3_02", "WATTSON", "Watch closely, B.I.T.! One drop of human code, one dash of eagle code! Activating the Super Synthesizer in 3, 2, 1!"),
    ("vo_s3_03", "B.I.T.", "Professor, your confidence is impressive. Your experiment is not."),
    ("vo_s4_prompt", "B.I.T.", "Before we check the real science, what do you think? Can human and bird DNA create a flying human?"),
    ("vo_s4_wrong", "B.I.T.", "Fun comic-book idea, but not in real life! Simply combining DNA does not magically sprout wings or feathers. Let's see why!"),
    ("vo_s4_right", "WATTSON", "Spot on! You are sharper than my Super Synthesizer! Let's look at the real science."),
    ("vo_s5_01", "B.I.T.", "That Super Synthesizer was cartoon fiction. In real science, DNA is not a soup recipe where you stir in one ingredient to get a superpower."),
    ("vo_s5_02", "WATTSON", "Aha! A bird's flight needs thousands of genes working together: hollow bones, strong chest muscles, feathers, lungs, and a brain wired to fly!"),
    ("vo_s5_03", "B.I.T.", "One gene cannot transfer a whole complex ability, and humans cannot create human-animal hybrids. Every species evolved its own specialised toolkit."),
    ("vo_s6_intro", "WATTSON", "Instead of mixing DNA, let's explore how five amazing animals evolved their own specialised superpowers! Tap any animal to inspect it."),
    ("vo_s6_eagle", "B.I.T.", "Eagles have densely packed light-sensing cells and specialised eye shapes, letting them spot small prey from kilometres away."),
    ("vo_s6_eagle_react", "WATTSON", "Even with my goggles, I still misplace my keys on my own desk!"),
    ("vo_s6_cheetah", "B.I.T.", "Cheetahs evolved flexible spines, specialised fast-twitch muscles, and non-retractable claws for grip, reaching highway speeds in seconds."),
    ("vo_s6_cheetah_react", "WATTSON", "My lab chair has wheels, which is almost as fast, until I hit the wall!"),
    ("vo_s6_dolphin", "B.I.T.", "Dolphins send out high-frequency clicks and read the returning echoes through specialised jaw and brain structures to see underwater."),
    ("vo_s6_dolphin_react", "WATTSON", "Like biological sonar! Better than shouting hello in a dark hallway."),
    ("vo_s6_gecko", "B.I.T.", "Gecko toes are covered in millions of microscopic hairs called setae that use gentle molecular attraction to cling to smooth walls without glue."),
    ("vo_s6_gecko_react", "WATTSON", "Incredible! And zero sticky tape residue on the lab ceiling!"),
    ("vo_s6_bat", "B.I.T.", "Bats are the only mammals capable of true powered flight, combining elongated finger-bone wings with sharp echolocation in the dark."),
    ("vo_s6_bat_react", "WATTSON", "Night-vision sound radar and wings? Nature truly is the ultimate engineer!"),
    ("vo_s7_01", "WATTSON", "We may not have eagle eyes or gecko toes, but humans have a superpower of our own: curiosity, reasoning, and working together!"),
    ("vo_s7_02", "B.I.T.", "By studying nature, humans invent microscopes, aircraft, sonar, and life-saving medicines, without needing wings of our own."),
    ("vo_s8_01", "WATTSON", "Take modern medicine! Genetic research lets scientists read the code of viruses and design safe vaccines."),
    ("vo_s8_02", "B.I.T.", "Some vaccines use a harmless genetic instruction, like a practice blueprint, to train our immune system. Vaccines do not change your DNA or create animal hybrids."),
    ("vo_s9_prompt", "WATTSON", "One last big question for you, scientist! Should scientists create anything they have the technology to create?"),
    ("vo_s9_wrong", "B.I.T.", "Careful! Just because a technology exists does not mean it is safe or wise to use without testing. Responsible science always checks safety, evidence, and ethics first."),
    ("vo_s9_right", "WATTSON", "Exactly right! Scientific breakthroughs are powerful tools. They require careful safety testing, honest evidence, and ethical responsibility."),
    ("vo_s10_01", "WATTSON", "Remember: the greatest superpower is knowledge. Use it wisely! Now, if you'll excuse me, I have an idea for a toast-buttering rocket!"),
    ("vo_s10_02", "B.I.T.", "I am already calling the fire extinguisher. Thank you for visiting the DNA Lab, human friends!"),
]


def get_wav_duration_ms(wav_path: Path) -> int:
    with wave.open(str(wav_path), 'rb') as wf:
        return int(round((wf.getnframes() / float(wf.getframerate())) * 1000))


def write_tone_wav(path: Path, duration_s: float, notes, volume=0.22, sample_rate=22050):
    n_samples = int(duration_s * sample_rate)
    with wave.open(str(path), 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        for i in range(n_samples):
            t = i / sample_rate
            val = 0.0
            for start, end, freq_start, freq_end in notes:
                if start <= t <= end:
                    prog = (t - start) / max(0.001, end - start)
                    freq = freq_start + (freq_end - freq_start) * prog
                    env = math.sin(math.pi * prog)
                    val += math.sin(2 * math.pi * freq * t) * env
            sample = max(-32767, min(32767, int(val * volume * 32767)))
            frames.extend(struct.pack('<h', sample))
        wf.writeframes(bytes(frames))


def synth_vo(clip_id: str, speaker: str, text: str):
    mp3_path = VO_DIR / f"{clip_id}.mp3"
    wav_path = VO_DIR / f"{clip_id}.wav"

    # Check if already freshly rendered in this gTTS run (indicated by >50KB typical size vs old say size, or force via .mp3/.gtts marker)
    if not (wav_path.exists() and wav_path.stat().st_size > 1000):
        for attempt in range(4):
            try:
                gTTS(text=text, lang='en', tld='co.in', slow=False).save(str(mp3_path))
                subprocess.run(
                    ['afconvert', '-f', 'WAVE', '-d', 'LEI16@22050', str(mp3_path), str(wav_path)],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                mp3_path.unlink(missing_ok=True)
                break
            except Exception:
                if attempt == 3:
                    raise
                time.sleep(2.0)

    return {
        "src": f"assets/audio/vo/{clip_id}.wav",
        "speaker": speaker,
        "text": text,
        "durationMs": get_wav_duration_ms(wav_path),
    }


def main():
    manifest = {"vo": {}, "bgm": {}, "sfx": {}}

    for clip_id, speaker, text in VO_LINES:
        manifest["vo"][clip_id] = synth_vo(clip_id, speaker, text)

    bgm_specs = {
        "bgm_attract": (4.0, [(0.0, 1.0, 261.6, 261.6), (1.0, 2.0, 329.6, 329.6), (2.0, 3.0, 392.0, 392.0), (3.0, 4.0, 523.3, 523.3)], 0.10),
        "bgm_lab": (4.0, [(0.0, 2.0, 220.0, 220.0), (2.0, 4.0, 261.6, 261.6)], 0.07),
        "bgm_finale": (3.0, [(0.0, 0.8, 392.0, 392.0), (0.8, 1.6, 493.9, 493.9), (1.6, 3.0, 587.3, 784.0)], 0.11),
    }
    for name, (dur_s, notes, vol) in bgm_specs.items():
        w = BGM_DIR / f"{name}.wav"
        write_tone_wav(w, dur_s, notes, volume=vol)
        manifest["bgm"][name] = f"assets/audio/bgm/{name}.wav"

    sfx_specs = {
        "sfx_tap": (0.16, [(0.0, 0.16, 520, 680)], 0.25),
        "sfx_confetti": (0.55, [(0.0, 0.2, 220, 880), (0.15, 0.55, 660, 1100)], 0.25),
        "sfx_scan": (0.45, [(0.0, 0.45, 440, 880)], 0.18),
        "sfx_correct": (0.35, [(0.0, 0.16, 523, 523), (0.16, 0.35, 659, 784)], 0.25),
        "sfx_nudge": (0.30, [(0.0, 0.30, 360, 290)], 0.20),
        "sfx_whoosh": (0.25, [(0.0, 0.25, 300, 160)], 0.15),
    }
    for name, (dur_s, notes, vol) in sfx_specs.items():
        w = SFX_DIR / f"{name}.wav"
        write_tone_wav(w, dur_s, notes, volume=vol)
        manifest["sfx"][name] = f"assets/audio/sfx/{name}.wav"

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print(f"GENERATED_GTTS_IN_VO: {len(manifest['vo'])} VO, {len(manifest['bgm'])} BGM, {len(manifest['sfx'])} SFX")


if __name__ == '__main__':
    main()
