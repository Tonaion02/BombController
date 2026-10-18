using System;
using System.Collections;
using System.Collections.Concurrent;
using System.Text;
using UnityEngine;
using Unity.WebRTC;





public class WebRTCHandler : MonoBehaviour
{
    private RTCPeerConnection connection;
    private RTCDataChannel data_channel;

    private readonly ConcurrentQueue<string> msgs_webrtc = new ConcurrentQueue<string>();

    public Action<string> on_signaling_out;
    public Action<string> on_message_received;

    private void Awake()
    {

    }

    private void Start()
    {
        StartCoroutine(WebRTC.Update());

        // T: Initialize connection (START)
        RTCConfiguration config = default;
        config.iceServers = new RTCIceServer[0];

        connection = new RTCPeerConnection(ref config);

        // T: Broadcast local ICE candidates
        connection.OnIceCandidate = on_ice_candidate;

        RTCDataChannelInit init = new RTCDataChannelInit { ordered = true };
        data_channel = connection.CreateDataChannel("data", init);
        data_channel.OnOpen = () => Debug.Log("WebRTC Direct DataChannel Opened!");
        data_channel.OnClose = () => Debug.Log("WebRTC DataChannel Closed!");
        data_channel.OnMessage = on_message;
        // T: Initialize connection (END)
    }

    private void on_message(Byte[] bytes)
    {
        string msg = Encoding.UTF8.GetString(bytes);
        on_message_received?.Invoke(msg);
    }

    private void on_ice_candidate(RTCIceCandidate candidate)
    {
        // T: DEBUG
        Debug.Log("Candidate!");
    }


    public void on_web_rtc_candidate()
    {

    }

    // T: This is called when an offer come from a WebApp client
    public void test_web_rtc(WebRTCOfferEvent web_rtc_offer_event)
    {
        // T: DEBUG
        Debug.Log("test_web_rtc");
    }

    // private void on_signaling_out()
    // {
    //     // T: DEBUG
    //     Debug.Log("on signaling out");
    // }

    private void OnDestroy()
    {

    }

    private void Update()
    {
        while (msgs_webrtc.TryDequeue(out var msg))
        {
            // T: DEBUG
            Debug.Log($"queue msgs: {msg}");
        }
    }

    public void start_connection()
    {
        // StartCoroutine();
    }

    // private IEnumerator create_offer_coroutine()
    // {

    // }

    public void send_msg()
    {

    }
}