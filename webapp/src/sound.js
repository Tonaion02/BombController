export const SOUND_DATA = {
    sounds_to_download: ["sound_1.mp3", "sound_2.mp3"],

    sounds: null,
    audio_ctx: null,
};

export function init_sound_manager()
{
    SOUND_DATA.sounds = new Map();

    SOUND_DATA.audio_ctx = new (window.AudioContext || window.webkitAudioContext)();
}

export function play_sound(id)
{
    const buff = SOUND_DATA.sounds.get(id);

    if (! buff)
    {
        // T: DEBUG
        console.log(`[AUDIO] Can't play: ${id}`);

        return;
    }

    const source = SOUND_DATA.audio_ctx.createBufferSource();
    source.buffer = buff;
    source.connect(SOUND_DATA.audio_ctx.destination);
    source.start(0);
}