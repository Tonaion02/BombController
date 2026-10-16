// using System;
// using UnityEditor;
// using UnityEngine;





// public class CustomGraphTab : EditorWindow
// {
//     [MenuItem("Window/Custom Line Graph")]
//     public static void OpenWindow()
//     {
//         // T: Creates or focuses the custom tab
//         GetWindow<CustomGraphTab>("Line Graph");
//     }

//     private void OnGUI()
//     {
//         // T: Render line within this tab only
//         Handles.color = Color.cyan;

//         VirtualPointerAcc virtual_pointer_acc = FindFirstObjectByType<VirtualPointerAcc>();
//         if (virtual_pointer_acc != null)
//         {
//             Handles.DrawAAPolyLine(4f, virtual_pointer_acc.points_buff.ToArray());

//             // T: Request repaint if data updates continuously
//             Repaint();
//         }
//     }
// }



using System.Collections.Generic;
using UnityEditor;
using UnityEngine;

public class CustomGraphTab : EditorWindow
{
    [MenuItem("Window/Custom Line Graph")]
    public static void OpenWindow()
    {
        GetWindow<CustomGraphTab>("Line Graph");
    }

    [SerializeField] private float time_window_seconds = 5.0f; // Shows last 5 seconds of data
    [SerializeField] private float max_acceleration = 15.0f;  // Y-axis range [-15, +15] m/s^2

    private void OnGUI()
    {
        VirtualPointerAcc virtual_pointer_acc = FindFirstObjectByType<VirtualPointerAcc>();
        if (virtual_pointer_acc == null || virtual_pointer_acc.points_buff.Count < 2)
        {
            EditorGUILayout.HelpBox("Waiting for VirtualPointerAcc data...", MessageType.Info);
            return;
        }

        List<Vector3> raw_points = virtual_pointer_acc.points_buff;
        float latest_time = raw_points[raw_points.Count - 1].x;
        float start_time = Mathf.Max(0f, latest_time - time_window_seconds);

        float width = position.width;
        float height = position.height;
        float center_y = height / 2.0f;

        List<Vector3> gui_points = new List<Vector3>();

        for (int i = 0; i < raw_points.Count; i++)
        {
            Vector3 p = raw_points[i];

            // T: Ignore points older than our time window
            if (p.x < start_time) continue;

            // 1. Scale Time (X) across window width [0, width]
            float normalized_x = (p.x - start_time) / time_window_seconds;
            float gui_x = normalized_x * width;

            // 2. Scale Acceleration (Y) around center_y
            // Note: GUI Y=0 is TOP, so positive acceleration subtracts from center_y (moves UP)
            float normalized_y = p.y / max_acceleration;
            float gui_y = center_y - (normalized_y * center_y);

            gui_points.Add(new Vector3(gui_x, gui_y, 0f));
        }

        if (gui_points.Count >= 2)
        {
            // T: Draw zero-acceleration baseline across window center
            Handles.color = new Color(1f, 1f, 1f, 0.2f);
            Handles.DrawLine(new Vector3(0, center_y, 0), new Vector3(width, center_y, 0));

            // T: Draw graph line
            Handles.color = Color.cyan;
            Handles.DrawAAPolyLine(3f, gui_points.ToArray());
        }

        Repaint();
    }
}