using UnityEngine;





public class DirectScreenPointer : MonoBehaviour
{
    public Vector2 screenPos; // Raw screen coordinates (X, Y)
    public Vector2 size = new Vector2(30, 30); // Rectangle width/height in pixels
    public Color rectangleColor = Color.red;

    // Call this method whenever new network/sensor data arrives
    public void UpdatePosition(Vector2 newScreenPos)
    {
        screenPos = newScreenPos;
        // screenPos = new Vector2(10.0f, 10.0f);
    }

    private void Update()
    {
        // Alternatively, calculate or smooth screenPos here every frame
    }

    private void OnGUI()
    {
        // OnGUI is called automatically by Unity on every frame repaint.
        // It immediately draws using the current frame's screenPos.
        GUI.color = rectangleColor;
        GUI.DrawTexture(new Rect(screenPos.x, Screen.height - screenPos.y, size.x, size.y), Texture2D.whiteTexture);
    }
}