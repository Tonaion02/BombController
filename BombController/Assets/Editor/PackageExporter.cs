#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEngine;





public static class PackageExporter
{
    private const string target_package_name = "BombController.unitypackage";

    private static readonly string[] assets_paths_to_export = new string[]
    {
        "Assets/src",
        "Assets/Plugins",
        "Assets/StreamingAssets/WebSocketServer",
        "Assets/Prefabs"
    };

    [MenuItem("Tools/Export Controller Package")]
    public static void export_package()
    {
        string destination_path = Path.Combine(Directory.GetCurrentDirectory(), "..", target_package_name);

        AssetDatabase.ExportPackage(
            assets_paths_to_export,
            destination_path,
            ExportPackageOptions.Recurse | ExportPackageOptions.IncludeDependencies
        );

        Debug.Log($"[Exporter] Successfully created package at: {destination_path}");
    }
}

#endif