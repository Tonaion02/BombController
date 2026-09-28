using System;
using UnityEngine;





public class TestHandleEvent : MonoBehaviour
{
    [SerializeField] private SoundManager sound_manager;
    private int current_direction = -1;

    public void OnEnable()
    {
        WebSocketHandler.instance.on_button_pressed.AddListener(play_music);
        WebSocketHandler.instance.on_button_pressed.AddListener(change_color_cube);
        WebSocketHandler.instance.on_button_pressed.AddListener(dir_cube);
        WebSocketHandler.instance.on_button_released.AddListener(undir_cube);
        WebSocketHandler.instance.on_slider_moved.AddListener(rotate_cube);





        // WebSocketHandler.on_button_pressed += play_music;
        // WebSocketHandler.on_button_pressed += change_color_cube;

        // WebSocketHandler.on_button_pressed += dir_cube;
        // WebSocketHandler.on_button_released += undir_cube;

        // WebSocketHandler.on_slider_moved += rotate_cube;



        // T: DEBUG (START)
        // GameObject  cube = gameObject;

        // MeshFilter filter = cube.GetComponent<MeshFilter>();
        // MeshRenderer renderer = cube.GetComponent<MeshRenderer>();

        // // 1. Build custom cube mesh with unique face UVs
        // filter.mesh = Create6ColorCubeMesh();

        // // 2. Create 3x2 pixel grid texture (6 distinct colors)
        // Texture2D debugTex = new Texture2D(3, 2);
        // debugTex.filterMode = FilterMode.Point; // Prevents color bleeding

        // Color[] faceColors = new Color[]
        // {
        //     Color.red,     // Face 0: Right  (+X)
        //     Color.cyan,    // Face 1: Left   (-X)
        //     Color.green,   // Face 2: Top    (+Y)
        //     Color.magenta, // Face 3: Bottom (-Y)
        //     Color.blue,    // Face 4: Front  (+Z)
        //     Color.yellow   // Face 5: Back   (-Z)
        // };

        // debugTex.SetPixels(faceColors);
        // debugTex.Apply();

        // // 3. Create material and assign texture
        // Shader shader = Shader.Find("Universal Render Pipeline/Unlit") 
        //              ?? Shader.Find("Unlit/Texture") 
        //              ?? Shader.Find("Standard");

        // Material mat = new Material(shader);
        // mat.mainTexture = debugTex;
        // renderer.material = mat;
        // T: DEBUG (END)
    }

    public void OnDisable()
    {
        // WebSocketHandler.instance.on_button_pressed -= play_music;
        // WebSocketHandler.instance.on_button_pressed -= change_color_cube;
        // WebSocketHandler.instance.on_button_pressed -= dir_cube;
        // WebSocketHandler.instance.on_button_released -= undir_cube;
        // WebSocketHandler.instance.on_slider_moved -= rotate_cube;

        WebSocketHandler.instance.on_button_pressed.RemoveListener(play_music);
        WebSocketHandler.instance.on_button_pressed.RemoveListener(change_color_cube);
        WebSocketHandler.instance.on_button_pressed.RemoveListener(dir_cube);
        WebSocketHandler.instance.on_button_released.RemoveListener(undir_cube);
        WebSocketHandler.instance.on_slider_moved.RemoveListener(rotate_cube);
    }

    public void Start()
    {

    }

    public void Update()
    {
        GameObject cube = gameObject;

        if(current_direction == 0) // T: Forward
        {
            cube.transform.position = new Vector3(cube.transform.position.x, cube.transform.position.y, cube.transform.position.z + 1);
        }
        else if(current_direction == 1) // T: Right
        {
            cube.transform.position = new Vector3(cube.transform.position.x + 1, cube.transform.position.y, cube.transform.position.z);
        }
        else if(current_direction == 2) // T: Backward
        {
            cube.transform.position = new Vector3(cube.transform.position.x, cube.transform.position.y, cube.transform.position.z - 1);
        }
        else if(current_direction == 3) // T: Left
        {
            cube.transform.position = new Vector3(cube.transform.position.x - 1, cube.transform.position.y, cube.transform.position.z);
        }
    }

    private void dir_cube(ButtonPressedEvent button_pressed_event)
    {
        // T: DEBUG
        // Debug.Log("dir_cube");

        if(button_pressed_event.id == "dpad_up")
        {
            current_direction = 0;
        }
        else if(button_pressed_event.id == "dpad_right")
        {
            current_direction = 1;
        }
        else if(button_pressed_event.id == "dpad_down")
        {
            current_direction = 2;
        }
        else if(button_pressed_event.id == "dpad_left")
        {
            current_direction = 3;
        }
    }

    private void undir_cube(ButtonReleasedEvent button_released_event)
    {
        // T: DEBUG
        // Debug.Log("undir_cube");

        if(button_released_event.id == "dpad_up"
        || button_released_event.id == "dpad_right"
        || button_released_event.id == "dpad_down"
        || button_released_event.id == "dpad_left")
        {
            current_direction = -1;
        }
    }

    private void rotate_cube(SliderMovedEvent slider_moved_event)
    {
        if(slider_moved_event.id == "slider1")
        {
            // GameObject cube = gameObject.transform.GetChild(0).gameObject;

            GameObject cube = gameObject;
            cube.transform.eulerAngles = new Vector3(0f, (float)slider_moved_event.value, 0f);
        }
    }

    private void change_color_cube(ButtonPressedEvent button_pressed_event)
    {
        if(button_pressed_event.id == "actionBtn2")
        {
            // GameObject cube = gameObject.transform.GetChild(0).gameObject;

            GameObject cube = gameObject;
            Renderer renderer = cube.GetComponent<Renderer>();

            if(renderer.material.color == Color.red)
            {
                renderer.material.color = Color.blue;
            }
            else
            {
                renderer.material.color = Color.red;
            }
        }
    }

    private void play_music(ButtonPressedEvent button_pressed_event)
    {
        // T: DEBUG
        Debug.Log($"id: {button_pressed_event.id}");

        if(button_pressed_event.id == "actionBtn1")
        {
            sound_manager.play_sfx();
        }
    }

    // T: DEBUG
    // private Mesh Create6ColorCubeMesh()
    // {
    //     Mesh mesh = new Mesh { name = "DebugCubeMesh" };

    //     // 24 Vertices (4 per face)
    //     Vector3[] vertices = new Vector3[]
    //     {
    //         // Right (+X)
    //         new Vector3( 0.5f, -0.5f, -0.5f), new Vector3( 0.5f,  0.5f, -0.5f), new Vector3( 0.5f,  0.5f,  0.5f), new Vector3( 0.5f, -0.5f,  0.5f),
    //         // Left (-X)
    //         new Vector3(-0.5f, -0.5f,  0.5f), new Vector3(-0.5f,  0.5f,  0.5f), new Vector3(-0.5f,  0.5f, -0.5f), new Vector3(-0.5f, -0.5f, -0.5f),
    //         // Top (+Y)
    //         new Vector3(-0.5f,  0.5f, -0.5f), new Vector3(-0.5f,  0.5f,  0.5f), new Vector3( 0.5f,  0.5f,  0.5f), new Vector3( 0.5f,  0.5f, -0.5f),
    //         // Bottom (-Y)
    //         new Vector3(-0.5f, -0.5f,  0.5f), new Vector3(-0.5f, -0.5f, -0.5f), new Vector3( 0.5f, -0.5f, -0.5f), new Vector3( 0.5f, -0.5f,  0.5f),
    //         // Front (+Z)
    //         new Vector3( 0.5f, -0.5f,  0.5f), new Vector3( 0.5f,  0.5f,  0.5f), new Vector3(-0.5f,  0.5f,  0.5f), new Vector3(-0.5f, -0.5f,  0.5f),
    //         // Back (-Z)
    //         new Vector3(-0.5f, -0.5f, -0.5f), new Vector3(-0.5f,  0.5f, -0.5f), new Vector3( 0.5f,  0.5f, -0.5f), new Vector3( 0.5f, -0.5f, -0.5f)
    //     };

    //     // UV coordinates mapping each face to one pixel in the 3x2 grid
    //     Vector2[] uvs = new Vector2[24];
    //     for (int i = 0; i < 6; i++)
    //     {
    //         float u = ((i % 3) + 0.5f) / 3f;
    //         float v = ((i / 3) + 0.5f) / 2f;
    //         Vector2 faceCenter = new Vector2(u, v);

    //         uvs[i * 4 + 0] = faceCenter;
    //         uvs[i * 4 + 1] = faceCenter;
    //         uvs[i * 4 + 2] = faceCenter;
    //         uvs[i * 4 + 3] = faceCenter;
    //     }

    //     // Triangles for 6 faces
    //     int[] triangles = new int[36];
    //     for (int i = 0; i < 6; i++)
    //     {
    //         int vIndex = i * 4;
    //         int tIndex = i * 6;
    //         triangles[tIndex + 0] = vIndex + 0;
    //         triangles[tIndex + 1] = vIndex + 1;
    //         triangles[tIndex + 2] = vIndex + 2;
    //         triangles[tIndex + 3] = vIndex + 0;
    //         triangles[tIndex + 4] = vIndex + 2;
    //         triangles[tIndex + 5] = vIndex + 3;
    //     }

    //     mesh.vertices = vertices;
    //     mesh.uv = uvs;
    //     mesh.triangles = triangles;
    //     mesh.RecalculateNormals();

    //     return mesh;
    // }
}