#!/usr/bin/env python3
"""
Generates offline Indian-accented English voice-over (.m4a via macOS Rishi en_IN + afconvert),
plus synthesised BGM loops and SFX clips for DNA LAB.
"""

import json
import math
import os
import struct
import subprocess
import wave
from pathlib import Path

ROOT = Path('/Users/sakthi/.gemini/antigravity/scratch/dna-lab/src/assets/audio')
VO_DIR = ROOT / 'vo'
BGM_DIR = ROOT / 'bgm'
SFX_DIR = ROOT / 'sfx'
MANIFEST_PATH = Path('/Users/sakthi/.gemini/antigravity/scratch/dna-lab/src/data/audio_manifest.json')

for d in (VO_DIR, BGM_DIR, SFX_DIR):
    d.mkdir(parents=True, exist_ok=True)

VO_LINES = [
    # Scene 2 (Intro)
    ("vo_s2_01", "WATTSON", "Namaste and welcome, future scientists! I am Professor Wattson, and this is my magnificent DNA Lab!", 185),
    ("vo_s2_02", "B.I.T.", "And I am B.I.T., Biological Intelligence Technician. Someone has to keep the Professor's wild ideas grounded.", 195),
    ("vo_s2_03", "WATTSON", "Inside every living cell is DNA, nature's tiny instruction manual! It guides how a creature grows, looks, and functions.", 185),
    ("vo_s2_04", "WATTSON", "So today I ask: what if we borrow a bird's DNA to fly? Science doesn't say impossible. It says, let's investigate!", 182),

    # Scene 3 (Experiment)
    ("vo_s3_01", "B.I.T.", "Professor, please remember that real genetics does not work like a kitchen blender.", 195),
    ("vo_s3_02", "WATTSON", "Nonsense, B.I.T.! One drop of human code, one dash of eagle code! Activating the Super Synthesizer in 3, 2, 1!", 188),
    ("vo_s3_03", "B.I.T.", "Professor, your confidence is impressive. Your experiment is not.", 190),

    # Scene 4 (Quiz A)
    ("vo_s4_prompt", "B.I.T.", "Before we check the real science, what do you think? Can human and bird DNA create a flying human?", 192),
    ("vo_s4_wrong", "B.I.T.", "Fun comic-book idea, but not in real life! Simply combining DNA does not magically sprout wings or feathers. Let's see why!", 192),
    ("vo_s4_right", "WATTSON", "Spot on! You are sharper than my Super Synthesizer! Let's look at the real science.", 185),

    # Scene 5 (Explanation)
    ("vo_s5_01", "B.I.T.", "That Super Synthesizer was cartoon fiction. In real science, DNA is not a soup recipe where you stir in one ingredient to get a superpower.", 192),
    ("vo_s5_02", "WATTSON", "Aha! A bird's flight needs thousands of genes working together: hollow bones, strong chest muscles, feathers, lungs, and a brain wired to fly!", 185),
    ("vo_s5_03", "B.I.T.", "One gene cannot transfer a whole complex ability, and humans cannot create human-animal hybrids. Every species evolved its own specialised toolkit.", 192),

    # Scene 6 (Animal Gallery)
    ("vo_s6_intro", "WATTSON", "Instead of mixing DNA, let's explore how five amazing animals evolved their own specialised superpowers! Tap any animal to inspect it.", 185),
    ("vo_s6_eagle", "B.I.T.", "Eagles have densely packed light-sensing cells and specialised eye shapes, letting them spot small prey from kilometres away.", 192),
    ("vo_s6_eagle_react", "WATTSON", "Even with my goggles, I still misplace my keys on my own desk!", 185),
    ("vo_s6_cheetah", "B.I.T.", "Cheetahs evolved flexible spines, specialised fast-twitch muscles, and non-retractable claws for grip, reaching highway speeds in seconds.", 192),
    ("vo_s6_cheetah_react", "WATTSON", "My lab chair has wheels, which is almost as fast, until I hit the wall!", 185),
    ("vo_s6_dolphin", "B.I.T.", "Dolphins send out high-frequency clicks and read the returning echoes through specialised jaw and brain structures to see underwater.", 192),
    ("vo_s6_dolphin_react", "WATTSON", "Like biological sonar! Better than shouting hello in a dark hallway.", 185),
    ("vo_s6_gecko", "B.I.T.", "Gecko toes are covered in millions of microscopic hairs called setae that use gentle molecular attraction to cling to smooth walls without glue.", 192),
    ("vo_s6_gecko_react", "WATTSON", "Incredible! And zero sticky tape residue on the lab ceiling!", 185),
    ("vo_s6_bat", "B.I.T.", "Bats are the only mammals capable of true powered flight, combining elongated finger-bone wings with sharp echolocation in the dark.", 192),
    ("vo_s6_bat_react", "WATTSON", "Night-vision sound radar and wings? Nature truly is the ultimate engineer!", 185),

    # Scene 7 (Human Intelligence)
    ("vo_s7_01", "WATTSON", "We may not have eagle eyes or gecko toes, but humans have a superpower of our own: curiosity, reasoning, and working together!", 185),
    ("vo_s7_02", "B.I.T.", "By studying nature, humans invent microscopes, aircraft, sonar, and life-saving medicines, without needing wings of our own.", 192),

    # Scene 8 (Vaccine Research)
    ("vo_s8_01", "WATTSON", "Take modern medicine! Genetic research lets scientists read the code of viruses and design safe vaccines.", 185),
    ("vo_s8_02", "B.I.T.", "Some vaccines use a harmless genetic instruction, like a practice blueprint, to train our immune system. Vaccines do not change your DNA or create animal hybrids.", 192),

    # Scene 9 (Responsible Science)
    ("vo_s9_prompt", "WATTSON", "One last big question for you, scientist! Should scientists create anything they have the technology to create?", 185),
    ("vo_s9_wrong", "B.I.T.", "Careful! Just because a technology exists does not mean it is safe or wise to use without testing. Responsible science always checks safety, evidence, and ethics first.", 192),
    ("vo_s9_right", "WATTSON", "Exactly right! Scientific breakthroughs are powerful tools. They require careful safety testing, honest evidence, and ethical responsibility.", 185),

    # Scene 10 (Final Message)
    ("vo_s10_01", "WATTSON", "Remember: the greatest superpower is knowledge. Use it wisely! Now, if you'll excuse me, I have an idea for a toast-buttering rocket!", 185),
    ("vo_s10_02", "B.I.T.", "I am already calling the fire extinguisher. Thank you for visiting the DNA Lab, human friends!", 192),
]


def wav_to_m4a(wav_path: Path, m4a_path: Path):
    subprocess.run(
        ['afconvert', '-f', 'm4af', '-d', 'aac', str(wav_path), str(m4a_path)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    wav_path.unlink(missing_ok=True)


def get_duration_ms(audio_path: Path) -> int:
    out = subprocess.check_output(['afinfo', str(audio_path)], text=True)
    for line in out.splitlines():
        if 'estimated duration:' in line:
            sec = float(line.split(':')[1].strip().split()[0])
            return int(round(sec * 1000))
    return 3000


def write_tone_wav(path: Path, duration_s: float, notes, volume=0.18, sample_rate=22050):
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


def main():
    manifest = {"vo": {}, "bgm": {}, "sfx": {}}

    # 1. Generate Indian-accented English VO
    for clip_id, speaker, text, rate in VO_LINES:
        aiff_path = VO_DIR / f"{clip_id}.aiff"
        m4a_path = VO_DIR / f"{clip_id}.m4a"
        subprocess.run(
            ['say', '-v', 'Rishi', '-r', str(rate), '-o', str(aiff_path), text],
            check=True,
        )
        wav_to_m4a(aiff_path, m4a_path)
        dur = get_duration_ms(m4a_path)
        manifest["vo"][clip_id] = {
            "src": f"assets/audio/vo/{clip_id}.m4a",
            "speaker": speaker,
            "text": text,
            "durationMs": dur,
        }

    # 2. Generate BGM loops
    bgm_specs = {
        "bgm_attract": (4.0, [(0.0, 1.0, 261.6, 261.6), (1.0, 2.0, 329.6, 329.6), (2.0, 3.0, 392.0, 392.0), (3.0, 4.0, 523.3, 523.3)], 0.08),
        "bgm_lab": (4.0, [(0.0, 2.0, 220.0, 220.0), (2.0, 4.0, 261.6, 261.6)], 0.05),
        "bgm_finale": (3.0, [(0.0, 0.8, 392.0, 392.0), (0.8, 1.6, 493.9, 493.9), (1.6, 3.0, 587.3, 784.0)], 0.09),
    }
    for name, (dur_s, notes, vol) in bgm_specs.items():
        w = BGM_DIR / f"{name}.wav"
        m = BGM_DIR / f"{name}.m4a"
        write_tone_wav(w, dur_s, notes, volume=vol)
        wav_to_m4a(w, m)
        manifest["bgm"][name] = f"assets/audio/bgm/{name}.m4a"

    # 3. Generate SFX
    sfx_specs = {
        "sfx_tap": (0.16, [(0.0, 0.16, 520, 680)], 0.2),
        "sfx_confetti": (0.55, [(0.0, 0.2, 220, 880), (0.15, 0.55, 660, 1100)], 0.22),
        "sfx_scan": (0.45, [(0.0, 0.45, 440, 880)], 0.15),
        "sfx_correct": (0.35, [(0.0, 0.16, 523, 523), (0.16, 0.35, 659, 784)], 0.2),
        "sfx_nudge": (0.30, [(0.0, 0.30, 360, 290)], 0.16),
        "sfx_whoosh": (0.25, [(0.0, 0.25, 300, 160)], 0.12),
    }
    for name, (dur_s, notes, vol) in sfx_specs.items():
        w = SFX_DIR / f"{name}.wav"
        m = SFX_DIR / f"{name}.m4a"
        write_tone_wav(w, dur_s, notes, volume=vol)
        wav_to_m4a(w, m)
        manifest["sfx"][name] = f"assets/audio/sfx/{name}.m4a"

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print(f"GENERATED_AUDIO_MANIFEST: {len(manifest['vo'])} VO, {len(manifest['bgm'])} BGM, {len(manifest['sfx'])} SFX")


if __name__ == '__main__':
    main()
