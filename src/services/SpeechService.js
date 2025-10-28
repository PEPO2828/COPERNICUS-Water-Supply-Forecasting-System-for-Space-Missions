/**
 * @file services/SpeechService.js
 * @description Handles optional text-to-speech functionality using the Web Speech API.
 * 
 * SRP (Single Responsibility Principle):
 * This module's only job is to interact with the Web Speech API.
 * It is completely decoupled from the rest of the application's logic.
 */

const synth = window.speechSynthesis;

/**
 * Speaks a given text message.
 * @param {string} text - The text to be spoken.
 */
function speak(text) {
    if (synth && text) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        synth.speak(utterance);
    }
}

export const SpeechService = {
    speak,
};
