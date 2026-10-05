using System;
using UnityEngine;
// using BombMath;
using TMPro;





class RotatingCube : MonoBehaviour
{
    public Quaternion last_reg_quaternion;
    public Quaternion baseline_rotation;
    private String axe;

    // T: DEBUG
    [SerializeField] private TextMeshProUGUI display_angles;

    public void OnEnable()
    {
        last_reg_quaternion = Quaternion.Euler(0, 0, 0);
        baseline_rotation = Quaternion.Euler(0, 0, 0);

        axe = "";
    }

    private void reset_rotation()
    {
        baseline_rotation = last_reg_quaternion;
    }

    public void button_pressed(ButtonPressedEvent button_pressed_event)
    {
        String id = button_pressed_event.id;

        if (id == "x")
        {
            axe = "x";
            reset_rotation();
        }
        else if (id == "y")
        {
            axe = "y";
            reset_rotation();
        }
        else if (id == "z")
        {
            axe = "z";
            reset_rotation();
        }

        if(id == "recenter")
        {
            reset_rotation();
        }
    }

    public void button_released(ButtonReleasedEvent button_released_event)
    {
        String id = button_released_event.id;
        if (id == "x" || id == "y" || id == "z")
        {
            axe = "";
            reset_rotation();
        }
    }

    public void update_display_angles(RawDeviceRotationEvent raw_device_rotation_event)
    {
        Quaternion rotation = BombMath.from_euler_to_quaternion(raw_device_rotation_event.alpha, raw_device_rotation_event.beta, raw_device_rotation_event.gamma);

        Quaternion delta_rotation = Quaternion.Inverse(baseline_rotation) * rotation;

        float angle_x = BombMath.get_angle_x(delta_rotation);
        float angle_y = BombMath.get_angle_y(delta_rotation);
        float angle_z = BombMath.get_angle_z(delta_rotation);

        display_angles.text = $"x: {(int)angle_x} \ny: {(int)angle_y} \nz: {(int)angle_z}";
    }

    // T: Perfect example of how it's possible to exctract the angle of a single
    // axis from a quaternion that represent the rotation of the phone.
    public void on_device_rotation(RawDeviceRotationEvent raw_device_rotation_event)
    {
        float degToRad = Mathf.Deg2Rad;
        float a = raw_device_rotation_event.alpha * degToRad;
        float b = raw_device_rotation_event.beta  * degToRad;
        float g = raw_device_rotation_event.gamma * degToRad;

        float cA = Mathf.Cos(a), sA = Mathf.Sin(a);
        float cB = Mathf.Cos(b), sB = Mathf.Sin(b);
        float cG = Mathf.Cos(g), sG = Mathf.Sin(g);

        // T: Compute 3D direction vectors from W3C matrix in Earth East-North-Up space
        // T: Top Edge vector (Device Y)
        Vector3 w3cTopEdge = new Vector3(
            -sA * cB,               // East  (X)
            cA * cB,               // North (Y)
            sB                     // Up    (Z)
        );

        // T: Out-of-screen Normal vector (Device Z)
        Vector3 w3cDisplayOut = new Vector3(
            cA * sG + sA * sB * cG, // East  (X)
            sA * sG - cA * sB * cG, // North (Y)
            cB * cG                 // Up    (Z)
        );

        // T: Remap W3C Right-Handed (X=East, Y=North, Z=Up) -> Unity Left-Handed (X=East, Y=Up, Z=North)
        Vector3 unityTopEdge   = new Vector3(w3cTopEdge.x,   w3cTopEdge.z,   w3cTopEdge.y);
        Vector3 unityDisplayOut = new Vector3(w3cDisplayOut.x, w3cDisplayOut.z, w3cDisplayOut.y);

        // T: Retrieve the current rotation
        Quaternion current_rotation = Quaternion.LookRotation(unityDisplayOut, unityTopEdge);

        // T: Update last registered quaternion
        last_reg_quaternion = current_rotation;

        // T: Retrieve the delta rotation from baseline rotation. The resulting quaternion
        // represent how much the element rotate from the rotation that is set like baseline_rotation.
        Quaternion delta_rotation = Quaternion.Inverse(baseline_rotation) * current_rotation;

        // T: We can extract the angle of rotation on each axis.
        // T: NOTE You need to use the custom method to do that, otherwise you will fall another time
        // to the problems of representation of angles with euler system.
        float angle_z = BombMath.get_angle_z(delta_rotation);
        float angle_x = BombMath.get_angle_y(delta_rotation);

        transform.rotation = Quaternion.Euler(-angle_x, 0, -angle_z);
    }

    public void on_device_rotation_2(RawDeviceRotationEvent raw_device_rotation_event)
    {
        float degToRad = Mathf.Deg2Rad;
        float a = raw_device_rotation_event.alpha * degToRad;
        float b = raw_device_rotation_event.beta  * degToRad;
        float g = raw_device_rotation_event.gamma * degToRad;

        float cA = Mathf.Cos(a), sA = Mathf.Sin(a);
        float cB = Mathf.Cos(b), sB = Mathf.Sin(b);
        float cG = Mathf.Cos(g), sG = Mathf.Sin(g);

        // 1. Compute 3D direction vectors from W3C matrix in Earth East-North-Up space
        // Top Edge vector (Device Y)
        Vector3 w3cTopEdge = new Vector3(
            -sA * cB,               // East  (X)
            cA * cB,               // North (Y)
            sB                     // Up    (Z)
        );

        // Out-of-screen Normal vector (Device Z)
        Vector3 w3cDisplayOut = new Vector3(
            cA * sG + sA * sB * cG, // East  (X)
            sA * sG - cA * sB * cG, // North (Y)
            cB * cG                 // Up    (Z)
        );

        // 2. Remap W3C Right-Handed (X=East, Y=North, Z=Up) -> Unity Left-Handed (X=East, Y=Up, Z=North)
        Vector3 unityTopEdge   = new Vector3(w3cTopEdge.x,   w3cTopEdge.z,   w3cTopEdge.y);
        Vector3 unityDisplayOut = new Vector3(w3cDisplayOut.x, w3cDisplayOut.z, w3cDisplayOut.y);

        // 3. Apply full 3D rotation directly to transform
        Quaternion current_rotation = Quaternion.LookRotation(unityDisplayOut, unityTopEdge);

        // T: Update last registered quaternion
        last_reg_quaternion = current_rotation;

        Quaternion delta_rotation = Quaternion.Inverse(baseline_rotation) * current_rotation;

        if (axe == "x")
        {
            float angle_x = BombMath.get_angle_x(delta_rotation);
            BombMath.set_single_axis(transform, Vector3.right, angle_x);
        }
        else if (axe == "y")
        {
            float angle_y = BombMath.get_angle_y(delta_rotation);
            BombMath.set_single_axis(transform, Vector3.up, angle_y);
        }
        else if (axe == "z")
        {
            float angle_z = BombMath.get_angle_z(delta_rotation);
            BombMath.set_single_axis(transform, Vector3.forward, angle_z);
        }
    }
}