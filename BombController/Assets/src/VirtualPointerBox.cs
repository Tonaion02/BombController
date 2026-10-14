using System;
using System.Collections.Generic;
using UnityEngine;
using Random = UnityEngine.Random;
using UnityEngine.UI;
using TMPro;





public class VirtualPointerBoxData
{
    public Image virtual_pointer_image;
    public Quaternion baseline_rotation;
    public Quaternion last_reg_quaternion;
    public bool selection_btn;
    public GameObject selected_object;
    // T: These are the values in each frame of the angles
    // measured like delta from a baseline.
    public float current_angle_x;
    public float current_angle_z;
}

// T: This is a class that is used principally with the goal to create a 
// T: TODO Investigate the bug about moving of objects that are a little bit farthest from Camera
public class VirtualPointerBox : MonoBehaviour
{
    // T: DEBUG
    #if UNITY_EDITOR
        [SerializeField] private TextMeshProUGUI display_angles;
    #endif

    [SerializeField] public Canvas target_canvas;
    public Dictionary<string, VirtualPointerBoxData> virtual_pointer_box_datas;

    [SerializeField] private Camera main_camera;
    [SerializeField] private float max_distance;
    [SerializeField] private LayerMask objects_layer = 1;
    [SerializeField] private LayerMask coords_area_layer = 4;
    [SerializeField] public GameObject coords_area;
    // T: This is the angle that is mapped for horizontal movements
    private float max_angle_z = 35.0f;
    private float max_angle_x;

    public Vector2 screen_coords;

    // T: TODO Drop all the images that are used like VirtualPointers
    private void OnEnable()
    {
        virtual_pointer_box_datas = new Dictionary<string, VirtualPointerBoxData>();

        // selection_btn = false;
        // selected_object = null;

        // last_reg_quaternion = Quaternion.Euler(0, 0, 0);
        // baseline_rotation = Quaternion.Euler(0, 0, 0);

        // T: determine max_angle_x from max_angle_x based on the ration 16:9
        max_angle_x = max_angle_z * (16 / 9);

        // T: Set the position of the CoordsArea, based on the position of the camera
        // coords_area.transform.position = main_camera.transform.position;
        coords_area.transform.position = new Vector3(main_camera.transform.position.x, main_camera.transform.position.y, main_camera.transform.position.z + 1000);
    }

    private void OnDisable()
    {

    }

    private void Update()
    {

    }

    public void on_new_connection(NewConnectionEvent new_connection_event)
    {
        // T: Create the Image for this new pointer (START)
        // string name_virtual_pointer = "VirtualPointerImage_" + new_connection_event.client_id.ToString();
        string name_virtual_pointer = "VirtualPointerImage_" + new_connection_event.client_id;
        GameObject new_image_obj = new GameObject(name_virtual_pointer);

        // T: Set like parent the selected canvas
        new_image_obj.transform.SetParent(target_canvas.transform, false);
        Image image_cmp = new_image_obj.AddComponent<Image>();
        // T: Create the Image for this new pointer (END)

        VirtualPointerBoxData vp_box_data = new VirtualPointerBoxData();
        vp_box_data.virtual_pointer_image = image_cmp;
        vp_box_data.baseline_rotation = Quaternion.Euler(0, 0, 0);
        vp_box_data.last_reg_quaternion = Quaternion.Euler(0, 0, 0);
        vp_box_data.current_angle_x = 0.0f;
        vp_box_data.current_angle_z = 0.0f;
        vp_box_data.selection_btn = false;
        vp_box_data.selected_object = null;

        // T: Save in the common dictionary the VirtualPointer's data
        virtual_pointer_box_datas[new_connection_event.client_id] = vp_box_data;

        // T: Select a random color for the virtual pointer image
        image_cmp.color = Random.ColorHSV();

        RectTransform rect_transform = image_cmp.rectTransform;
        rect_transform.anchoredPosition = new Vector2(0.0f, 0.0f);
        rect_transform.sizeDelta = new Vector2(5.0f, 5.0f);
    }

    public void on_close_connection(CloseConnectionEvent close_connection_event)
    {
        // T: DEBUG
        Debug.LogWarning($"Closed connection: {close_connection_event.client_id}");

        // VirtualPointerBoxData vp_box_data = virtual_pointer_box_datas[close_connection_event.client_id];
        VirtualPointerBoxData vp_box_data = virtual_pointer_box_datas.GetValueOrDefault(close_connection_event.client_id, null);

        if (vp_box_data != null)
        {
            // T: Delete the VirtualPointer Object
            Destroy(vp_box_data.virtual_pointer_image.gameObject);

            // T: Remove the lock from an object

            // T: Remove from the dictionary the VirtualPointerBoxData associated with that id
            virtual_pointer_box_datas.Remove(close_connection_event.client_id);
        }
        else
        {
            // T: DEBUG
            Debug.LogWarning($"vp_box_data = null | on_close_connection");
        }
    }

    // T: TODO Add here testing clicking
    public void reset_rotation(ButtonPressedEvent button_pressed_event)
    {
        if (button_pressed_event.id == "reset_rotation")
        {
            VirtualPointerBoxData vp_box_data = virtual_pointer_box_datas.GetValueOrDefault(button_pressed_event.client_id, null);

            if (vp_box_data != null)
            {
                // baseline_rotation = last_reg_quaternion;
                vp_box_data.baseline_rotation = vp_box_data.last_reg_quaternion;

                // T: Reset Virtual Pointer on the canvas
                // virtual_pointer_image.rectTransform.anchoredPosition = new Vector2() { x = 0.0f, y = 0.0f };
                vp_box_data.virtual_pointer_image.rectTransform.anchoredPosition = new Vector2(0.0f, 0.0f);
            }
            else
            {
                // T: DEBUG
                Debug.LogWarning("vp_box_data = null | reset_rotation");
            }
        }
    }


    // T: TODO Probably is better to use a single coords area that occupy the entirety of the camera,
    // I think that I can find a way to perfectly position this coords area at the limit of the frustum
    // of the camera.
    public void device_rotation(RawDeviceRotationEvent raw_device_rotation_event)
    {
        // Quaternion rotation = BombMath.from_euler_to_quaternion(raw_device_rotation_event.alpha, raw_device_rotation_event.beta, raw_device_rotation_event.gamma);

        // // T: Update last_reg_quaternion
        // last_reg_quaternion = rotation;

        // // T: This is necessary to measure the delta of the rotation between the baseline
        // // rotation(the rotation that is set like reference) and the current rotation.
        // Quaternion delta_rotation = Quaternion.Inverse(baseline_rotation) * rotation;

        // // T: Retrieve angles of rotation (START)
        // float angle_x = BombMath.get_angle_x(delta_rotation);
        // float angle_y = BombMath.get_angle_y(delta_rotation);
        // float angle_z = BombMath.get_angle_z(delta_rotation);
        // // T: Retrieve angles of rotation (END)

        // // T: DEBUG
        // #if UNITY_EDITOR
        //     display_angles.text = $"x: {angle_x} \ny: {angle_y} \nz: {angle_z}";
        // #endif

        // if (angle_x >= max_angle_x)
        // {
        //     angle_x = max_angle_x;
        // }
        // else if (angle_x <= -max_angle_x)
        // {
        //     angle_x = -max_angle_x;
        // }
        // current_angle_x = angle_x;

        // if (angle_z >= max_angle_z)
        // {
        //     angle_z = max_angle_z;
        // }
        // else if (angle_z <= -max_angle_z)
        // {
        //     angle_z = -max_angle_z;
        // }
        // current_angle_z = angle_z;


        // VirtualPointerBoxData vp_box_data = virtual_pointer_box_datas[raw_device_rotation_event.client_id];
        VirtualPointerBoxData vp_box_data = virtual_pointer_box_datas.GetValueOrDefault(raw_device_rotation_event.client_id, null);

        if (vp_box_data != null)
        {
            Quaternion rotation = BombMath.from_euler_to_quaternion(raw_device_rotation_event.alpha, raw_device_rotation_event.beta, raw_device_rotation_event.gamma);

            // T: Update last_reg_quaternion
            vp_box_data.last_reg_quaternion = rotation;

            // T: This is necessary to measure the delta of the rotation between the baseline
            // rotation(the rotation that is set like reference) and the current rotation.
            Quaternion delta_rotation = Quaternion.Inverse(vp_box_data.baseline_rotation) * rotation;

            // T: Retrieve angles of rotation (START)
            float angle_x = BombMath.get_angle_x(delta_rotation);
            float angle_y = BombMath.get_angle_y(delta_rotation);
            float angle_z = BombMath.get_angle_z(delta_rotation);
            // T: Retrieve angles of rotation (END)

            // T: DEBUG
            #if UNITY_EDITOR
                display_angles.text = $"x: {angle_x} \ny: {angle_y} \nz: {angle_z}";
            #endif

            if (angle_x >= max_angle_x)
            {
                angle_x = max_angle_x;
            }
            else if (angle_x <= -max_angle_x)
            {
                angle_x = -max_angle_x;
            }
            vp_box_data.current_angle_x = angle_x;

            if (angle_z >= max_angle_z)
            {
                angle_z = max_angle_z;
            }
            else if (angle_z <= -max_angle_z)
            {
                angle_z = -max_angle_z;
            }
            vp_box_data.current_angle_z = angle_z;





            // T: Retrieve limits of the canvas (START)
            // T: Hopefully limits of the canvas are the limits of the screen.
            RectTransform rect_transform = target_canvas.GetComponent<RectTransform>();
            
            float max_w = rect_transform.rect.width / 2f;
            float max_h = rect_transform.rect.height / 2f;
            // T: Retrieve limits of the canvas (END)

            // T: Update the Virtual Pointer Image coordinates (START)
            Vector2 vp_pos = new Vector2(0.0f, 0.0f);
            vp_pos.x = (vp_box_data.current_angle_z * max_w) / max_angle_z;
            vp_pos.y = (vp_box_data.current_angle_x * max_h) / max_angle_x;
            // T: Update the Virtual Pointer Image coordinates (END)

            vp_box_data.virtual_pointer_image.rectTransform.anchoredPosition = vp_pos;

            // T: Bring in screen coordinates (START)
            float z_1 = vp_box_data.current_angle_z + max_angle_z;
            float x_1 = vp_box_data.current_angle_x + max_angle_x;

            vp_pos.x = (z_1 * Screen.width) / (2 * max_angle_z);
            vp_pos.y = (x_1 * Screen.height) / (2 * max_angle_x);

            // screen_coords = new Vector2(z_1, x_1);
            // T: Bring in screen coordinates (END)

            // T: If no object is selected search for an object to select
            if (vp_box_data.selected_object == null)
            {
                Ray ray = main_camera.ScreenPointToRay(vp_pos);

                if (Physics.Raycast(ray, out RaycastHit hit_info, max_distance, objects_layer))
                {
                    if (vp_box_data.selection_btn)
                    {
                        vp_box_data.selected_object = hit_info.collider.gameObject;

                        // T: The invisble area need to follow the selected_object to retrieve
                        // the coordinates where to move the selected_object through raycast.
                        coords_area.transform.position = vp_box_data.selected_object.transform.position;
                    }
                    else
                    {

                    }
                }
            }
            else
            {
                // T: When you have an object selected, the selection button become
                // the unselection button.
                if (vp_box_data.selection_btn)
                {
                    vp_box_data.selected_object = null;
                }
                else
                {
                    Ray ray = main_camera.ScreenPointToRay(vp_pos);

                    if (Physics.Raycast(ray, out RaycastHit hit_info, max_distance, coords_area_layer))
                    {
                        Vector3 hit_point = hit_info.point;
                        hit_point = new Vector3(hit_point.x, hit_point.y, vp_box_data.selected_object.transform.position.z);

                        vp_box_data.selected_object.transform.position = hit_point;
                        coords_area.transform.position = hit_point;
                    }
                }
            }

            vp_box_data.selection_btn = false;
        }
    }

    public void on_select_button(ButtonPressedEvent button_pressed_event)
    {
        if (button_pressed_event.id == "select")
        {
            VirtualPointerBoxData vp_box_data = virtual_pointer_box_datas[button_pressed_event.client_id];
            vp_box_data.selection_btn = true;
        }
    }
}