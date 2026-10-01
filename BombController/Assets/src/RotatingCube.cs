using System;
using UnityEngine;





class RotatingCube : MonoBehaviour
{
    public Quaternion last_reg_quaternion;
    public Quaternion baseline_rotation;

    public void OnEnable()
    {
        last_reg_quaternion = Quaternion.Euler(0, 0, 0);
        baseline_rotation = Quaternion.Euler(0, 0, 0);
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
        Vector3 temp = Vector3.ProjectOnPlane(delta_rotation * Vector3.forward, Vector3.right);
        float angle_x = Vector3.SignedAngle(Vector3.forward, temp, Vector3.right);

        transform.rotation = Quaternion.Euler(angle_x, 0, 0);
    }

    public void reset_rotation(ButtonPressedEvent button_pressed_event)
    {
        if(button_pressed_event.id == "actionBtn2")
        {
            baseline_rotation = last_reg_quaternion;
        }
    }
}