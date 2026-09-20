using UnityEngine;





public class SoundManager : MonoBehaviour
{
    // T: Serialized fields to assign audio clips in the Inspector
    [Header("Audio Sounds")]
    [SerializeField] private AudioClip background_music;
    [SerializeField] private AudioClip button_click_sfx;

    // T: Reference to the local AudioSource component
    [SerializeField] private AudioSource audio_source;

    private void Awake()
    {
        // T: Get the AudioSource component if not assigned manually
        if (audio_source == null)
        {
            audio_source = GetComponent<AudioSource>();
        }
    }

    private void Start()
    {
        // T: Start playing looping background music
        play_music();
    }

    // T: Function to play looping background music
    public void play_music()
    {
        if (audio_source == null || background_music == null)
        {
            return;
        }

        // T: Assign clip and set looping options
        audio_source.clip = background_music;
        audio_source.loop = true;
        audio_source.Play();
    }

    // T: Function to play quick sound effects without cutting off existing sounds
    public void play_sfx()
    {
        if (audio_source == null || button_click_sfx == null)
        {
            return;
        }

        // T: PlayOneShot allows multiple SFX to overlap cleanly
        audio_source.PlayOneShot(button_click_sfx);
    }

    // T: Static helper function to play a 3D sound at a world coordinate
    // public void play_sfx_at_position(AudioClip clip, Vector3 target_position)
    // {
    //     if (clip == null)
    //     {
    //         return;
    //     }

    //     // T: Spawns a temporary AudioSource at location and auto-destroys on finish
    //     AudioSource.PlayClipAtPoint(clip, target_position);
    // }
}