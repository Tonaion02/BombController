using System.Collections.Generic;
using UnityEditor;
using UnityEngine;





public class CustomGraphTab : EditorWindow
{
    [SerializeField] private float time_window_seconds = 5.0f; // Shows last 5 seconds of data
    [SerializeField] private float max_acceleration = 15.0f;  // Y-axis range [-15, +15] m/s^2

    [MenuItem("Window/Custom Line Graph")]
    public static void OpenWindow()
    {
        GetWindow<CustomGraphTab>("Line Graph");
    }

    // Palette to distinguish multiple plots
    private readonly Color[] plot_colors = new Color[] { Color.cyan, Color.yellow, Color.magenta, Color.green, Color.red };

    private void OnGUI()
    {
        // 1. Support multiple targets instead of a single instance
        VirtualPointerAcc[] targets = FindObjectsByType<VirtualPointerAcc>(FindObjectsSortMode.None);
        if (targets == null || targets.Length == 0)
        {
            EditorGUILayout.HelpBox("Waiting for VirtualPointerAcc data...", MessageType.Info);
            return;
        }

        // Margins reserved for axis labels
        float margin_left = 50f;
        float margin_bottom = 20f;
        float margin_top = 20f;

        float width = position.width - margin_left - 10f;
        float height = position.height - margin_bottom - margin_top;
        float center_y = margin_top + (height / 2.0f);

        // --- DRAW AXES & LABELS ---
        Handles.color = new Color(1f, 1f, 1f, 0.2f);
        // Center baseline
        Handles.DrawLine(new Vector3(margin_left, center_y, 0), new Vector3(margin_left + width, center_y, 0));
        // Y-Axis line
        Handles.DrawLine(new Vector3(margin_left, margin_top, 0), new Vector3(margin_left, margin_top + height, 0));

        // Y-Axis Text
        GUI.Label(new Rect(5, margin_top - 8, 40, 20), $"+{max_acceleration:F1}");
        GUI.Label(new Rect(5, center_y - 8, 40, 20), " 0.0");
        GUI.Label(new Rect(5, margin_top + height - 8, 40, 20), $"-{max_acceleration:F1}");

        // X-Axis Text
        GUI.Label(new Rect(margin_left, margin_top + height + 2, 50, 20), $"-{time_window_seconds:F0}s");
        GUI.Label(new Rect(margin_left + width - 25, margin_top + height + 2, 50, 20), "0s");

        // --- DRAW PLOTS ---
        for (int t = 0; t < targets.Length; t++)
        {
            VirtualPointerAcc virtual_pointer_acc = targets[t];
            List<Vector3> raw_points = virtual_pointer_acc.points_buff;

            if (raw_points == null || raw_points.Count < 2) continue;

            float latest_time = raw_points[raw_points.Count - 1].x;
            float start_time = Mathf.Max(0f, latest_time - time_window_seconds);

            List<Vector3> gui_points = new List<Vector3>();

            for (int i = 0; i < raw_points.Count; i++)
            {
                Vector3 p = raw_points[i];

                // Ignore points older than time window
                if (p.x < start_time) continue;

                // 1. Scale Time (X) across window width [0, width] + margin
                float normalized_x = (p.x - start_time) / time_window_seconds;
                float gui_x = margin_left + (normalized_x * width);

                // 2. Scale Acceleration (Y) around center_y
                float normalized_y = p.y / max_acceleration;
                float gui_y = center_y - (normalized_y * (height / 2.0f));

                gui_points.Add(new Vector3(gui_x, gui_y, 0f));
            }

            if (gui_points.Count >= 2)
            {
                // Draw line with unique color
                Color line_color = plot_colors[t % plot_colors.Length];
                Handles.color = line_color;
                Handles.DrawAAPolyLine(3f, gui_points.ToArray());

                // Label near the latest point of each line
                Vector3 last_pt = gui_points[gui_points.Count - 1];
                GUIStyle name_style = new GUIStyle(EditorStyles.boldLabel) { normal = { textColor = line_color } };
                GUI.Label(new Rect(last_pt.x - 70, last_pt.y - 16, 70, 20), virtual_pointer_acc.gameObject.name, name_style);
            }
        }

        Repaint();
    }
}