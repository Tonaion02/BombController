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

async function load_sound(id, url)
{
    try
    {
        const response = await fetch(url);
        const array_buff = await response.arrayBuffer();
        const decoded_buff = await SOUND_DATA.audio_ctx.decodeAudioData(array_buff);

        SOUND_DATA.sounds.set(id, decoded_buff);
    }
    catch (err)
    {
        // T: ERROR
        console.error(`[Audio] Failed to load sound ${id}, ${url}`, err);
    }
}

export async function fetch_sounds(host_ip)
{
    const base_url = `https://${host_ip}:8081/sounds/`;

    const tasks = [];

    for (const sound_index in SOUND_DATA.sounds_to_download)
    {
        const sound_name = SOUND_DATA.sounds_to_download[sound_index];

        // T: DEBUG
        console.log(sound_name);

        const url = base_url + sound_name;

        const response = load_sound(sound_name, url);
        tasks.push(response);
    }

    await Promise.all(tasks);

    // T: DEBUG
    console.log("[Audio] All audio files are loaded");
}
