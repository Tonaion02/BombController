using System;
using UnityEngine;
using UnityEngine.UI;
using TMPro;





// T: This is a class that is used principally with the goal to create a 
public class VirtualPointer : MonoBehaviour
{
    [SerializeField] private Image virtual_pointer_image;
    [SerializeField] private TextMeshProUGUI display_angles;

    private Quaternion baseline_rotation;
    private Quaternion last_reg_quaternion;
    private Vector2 move;
    private const float max_treshold = 40.0f;
    private const float min_treshold = 3.0f;

    private void OnEnable()
    {
        last_reg_quaternion = Quaternion.Euler(0, 0, 0);
        baseline_rotation = Quaternion.Euler(0, 0, 0);
        move = new Vector2(0.0f, 0.0f);
    }

    private void OnDisable()
    {

    }

    private void Update()
    {
        Vector2 vp_pos = virtual_pointer_image.rectTransform.anchoredPosition;

        // T: Retrieve limits of the canvas (START)
        // T: Hopefully limits of the canvas are the limits of the screen.
        RectTransform rect_transform = virtual_pointer_image.canvas.GetComponent<RectTransform>();
        float max_w = rect_transform.rect.width / 2f;
        float max_h = rect_transform.rect.height / 2f;
        // T: Retrieve limits of the canvas (END)

        // T: Update the Virtual Pointer Image coordinates (START)
        vp_pos.x += move.x;
        if (vp_pos.x < -max_w)
        {
            vp_pos.x = -max_w;
        }
        else if (vp_pos.x > max_w)
        {
            vp_pos.x = max_w;
        }

        vp_pos.y += move.y;
        if (vp_pos.y < -max_h)
        {
            vp_pos.y = -max_h;
        }
        else if (vp_pos.y > max_h)
        {
            vp_pos.y = max_h;
        }

        virtual_pointer_image.rectTransform.anchoredPosition = vp_pos;
        // T: Update the Virtual Pointer Image coordinates (END)
    }

    public void reset_rotation(ButtonPressedEvent button_pressed_event)
    {
        if (button_pressed_event.id == "reset_rotation")
        {
            baseline_rotation = last_reg_quaternion;

            // T: Reset Virtual Pointer on the canvas
            virtual_pointer_image.rectTransform.anchoredPosition = new Vector2() { x = 0.0f, y = 0.0f };
        }
    }

    public void device_rotation(RawDeviceRotationEvent raw_device_rotation_event)
    {
        Quaternion rotation = BombMath.from_euler_to_quaternion(raw_device_rotation_event.alpha, raw_device_rotation_event.beta, raw_device_rotation_event.gamma);

        // T: Update last_reg_quaternion
        last_reg_quaternion = rotation;

        // T: This is necessary to measure the delta of the rotation between the baseline
        // rotation(the rotation that is set like reference) and the current rotation.
        Quaternion delta_rotation = Quaternion.Inverse(baseline_rotation) * rotation;

        // T: Retrieve angles of rotation (START)
        float angle_x = BombMath.get_angle_x(delta_rotation);
        float angle_y = BombMath.get_angle_y(delta_rotation);
        float angle_z = BombMath.get_angle_z(delta_rotation);
        // T: Retrieve angles of rotation (END)

        // T: DEBUG
        display_angles.text = $"x: {(int)angle_x} \ny: {(int)angle_y} \nz: {(int)angle_z}";

        if (angle_x >= min_treshold)
        {
            if(angle_x >= max_treshold)
            {
                angle_x = max_treshold;
            }
            move.y = (angle_x / max_treshold);
        }
        else if (angle_x <= -min_treshold)
        {
            if (angle_x <= -max_treshold)
            {
                angle_x = -max_treshold;
            }
            move.y = (angle_x / max_treshold);
        }
        else
        {
            move.y = 0.0f;
        }

        if (angle_z >= min_treshold)
        {
            if (angle_z >= max_treshold)
            {
                angle_z = max_treshold;
            }
            move.x = (angle_z / max_treshold);
        }
        else if (angle_z <= -min_treshold)
        {
            if (angle_z <= -max_treshold)
            {
                angle_z = -max_treshold;
            }
            move.x = (angle_z / max_treshold);
        }
        else
        {
            move.x = 0.0f;
        }
    }
}