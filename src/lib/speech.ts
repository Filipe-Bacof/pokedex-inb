'use client'

export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function pickEnglishVoice() {
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang === 'en-US' && /google|natural/i.test(v.name)) ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en')) ??
    null
  )
}

/** Speaks a text like the Pokédex from the anime. Returns a stop function. */
export function speak(text: string, onEnd: () => void) {
  const synth = window.speechSynthesis
  synth.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.voice = pickEnglishVoice()
  utterance.rate = 1
  utterance.pitch = 0.8
  utterance.onend = onEnd
  utterance.onerror = onEnd
  synth.speak(utterance)

  return () => {
    utterance.onend = null
    utterance.onerror = null
    synth.cancel()
  }
}
