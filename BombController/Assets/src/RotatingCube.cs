using System;
using UnityEngine;





class RotatingCube : MonoBehaviour
{
    public Quaternion last_reg_quaternion;
    public Quaternion baseline_rotation;
    private String axe;

    public void OnEnable()
    {
        last_reg_quaternion = Quaternion.Euler(0, 0, 0);
        baseline_rotation = Quaternion.Euler(0, 0, 0);

        axe = "";
    }

    // T: Methods to exctract a single angle of rotation from a quaternion (START)
    private float get_angle_x(Quaternion q)
    {
        Vector3 t = Vector3.ProjectOnPlane(q * Vector3.forward, Vector3.right);
        float angle_x = Vector3.SignedAngle(Vector3.forward, t, Vector3.right);
        return angle_x;
    }

    private float get_angle_y(Quaternion q)
    {
        Vector3 t = Vector3.ProjectOnPlane(q * Vector3.forward, Vector3.up);
        float angle_y = Vector3.SignedAngle(Vector3.forward, t, Vector3.up);
        return angle_y;
    }

    private float get_angle_z(Quaternion q)
    {
        Vector3 t = Vector3.ProjectOnPlane(q * Vector3.up, Vector3.forward);
        float angle_z = Vector3.SignedAngle(Vector3.up, t, Vector3.forward);
        return angle_z;
    }
    // T: Methods to exctract a single angle of rotation from a quaternion (END)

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

    private static void set_single_axis(Transform target, Vector3 local_axis, float new_angle)
    {
        Quaternion current = target.localRotation;

        Vector3 rotation = new Vector3(current.x, current.y, current.z);
        Vector3 axis_proj = Vector3.Project(rotation, local_axis);
        Quaternion twist = new Quaternion(axis_proj.x, axis_proj.y, axis_proj.z, current.w).normalized;

        Quaternion swing = current * Quaternion.Inverse(twist);
        Quaternion new_twist = Quaternion.AngleAxis(new_angle, local_axis);

        target.localRotation = swing * new_twist;
    }

    public void on_device_rotation(RawDeviceRotationEvent raw_device_rotation_event)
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

        float angle_z = get_angle_z(delta_rotation);
        transform.rotation = Quaternion.Euler(0, 0, -angle_z);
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
        // Vector3 temp = Vector3.ProjectOnPlane(delta_rotation * Vector3.forward, Vector3.right);
        // float angle_x = Vector3.SignedAngle(Vector3.forward, temp, Vector3.right);

        // transform.rotation = Quaternion.Euler(angle_x, 0, 0);

        if (axe == "x")
        {
            // Vector3 euler = transform.localEulerAngles;
            // euler.x = get_angle_x(delta_rotation);
            // transform.localEulerAngles = euler;

            float angle_x = get_angle_x(delta_rotation);
            set_single_axis(transform, Vector3.right, angle_x);
        }
        else if (axe == "y")
        {
            // Vector3 euler = transform.localEulerAngles;
            // euler.y = get_angle_y(delta_rotation);
            // transform.localEulerAngles = euler;

            float angle_y = get_angle_y(delta_rotation);
            set_single_axis(transform, Vector3.up, angle_y);
        }
        else if (axe == "z")
        {
            // Vector3 euler = transform.localEulerAngles;
            // euler.z = get_angle_z(delta_rotation);
            // transform.localEulerAngles = euler;

            float angle_z = get_angle_z(delta_rotation);
            set_single_axis(transform, Vector3.forward, angle_z);
        }
    }
}