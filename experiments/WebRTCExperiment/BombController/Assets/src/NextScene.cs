using System;
using UnityEngine;
using UnityEngine.SceneManagement;





public class NextScene : MonoBehaviour
{
    [SerializeField] public string scene_name;

    public void next_scene()
    {
        SceneManager.LoadScene(scene_name, LoadSceneMode.Single);
    }
}