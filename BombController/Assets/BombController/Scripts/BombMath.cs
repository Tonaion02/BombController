using System;
using UnityEngine;





// T: This is a class that contain some math utility methods specific for BombController

public class BombMath
{
    // T: This methods correctly converts angles that come from a smarthphone
    // from euler system to a quaternion.
    // T: This is useful because otherwise angles will suffer of various problems
    // that are classical on euler angles, like for example the Gimbal-Lock: https://en.wikipedia.org/wiki/Gimbal_lock.
    public static Quaternion from_euler_to_quaternion(float alpha, float beta, float gamma)
    {
        float degToRad = Mathf.Deg2Rad;
        float a = alpha * degToRad;
        float b = beta  * degToRad;
        float g = gamma * degToRad;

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

        return current_rotation;
    }

    // T: Methods to exctract a single angle of rotation from a quaternion (START)
    public static float get_angle_x(Quaternion q)
    {
        Vector3 t = Vector3.ProjectOnPlane(q * Vector3.forward, Vector3.right);
        float angle_x = Vector3.SignedAngle(Vector3.forward, t, Vector3.right);
        return angle_x;
    }

    public static float get_angle_y(Quaternion q)
    {
        Vector3 t = Vector3.ProjectOnPlane(q * Vector3.forward, Vector3.up);
        float angle_y = Vector3.SignedAngle(Vector3.forward, t, Vector3.up);
        return angle_y;
    }

    public static float get_angle_z(Quaternion q)
    {
        Vector3 t = Vector3.ProjectOnPlane(q * Vector3.up, Vector3.forward);
        float angle_z = Vector3.SignedAngle(Vector3.up, t, Vector3.forward);
        return angle_z;
    }
    // T: Methods to exctract a single angle of rotation from a quaternion (END)

    // T: This method is useful to rotate an element on a single axis of new_angle in euler system
    public static void set_single_axis(Transform target, Vector3 local_axis, float new_angle)
    {
        Quaternion current = target.localRotation;

        Vector3 rotation = new Vector3(current.x, current.y, current.z);
        Vector3 axis_proj = Vector3.Project(rotation, local_axis);
        Quaternion twist = new Quaternion(axis_proj.x, axis_proj.y, axis_proj.z, current.w).normalized;

        Quaternion swing = current * Quaternion.Inverse(twist);
        Quaternion new_twist = Quaternion.AngleAxis(new_angle, local_axis);

        target.localRotation = swing * new_twist;
    }
}