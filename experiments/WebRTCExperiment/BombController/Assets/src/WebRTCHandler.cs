using System;
using System.Collections;
using Unity.WebRTC;
using Unity.WebRTC.Samples;
using UnityEngine;
using UnityEngine.UI;





// T: TODO Substitute the send on WebSocket with possibility to send private message
class WebRTCHandler : MonoBehaviour
{
    private RTCPeerConnection connection;
    private RTCDataChannel data_channel;

    private void Start()
    {

    }

    private void Awake()
    {

    }

    private void OnEnable()
    {
        web_rtc_init();
    }

    private void OnDisable()
    {

    }

    private void web_rtc_init()
    {
        // T: DEBUG
        Debug.Log("[WebRTC] Init.");

        RTCConfiguration config = default;
        config.iceServers = new RTCIceServer[]
        {
            new RTCIceServer { urls = new string[] { "stun:stun.l.google.com:19302" } }
        };

        connection = new RTCPeerConnection(ref config);

        connection.OnIceCandidate = on_ice_candidate;
        // T: TODO Implement for debugging/other things
        // connection.OnIceConnectionChange;
        connection.OnDataChannel = on_data_channel;
    }
 
    private void on_ice_candidate(RTCIceCandidate candidate)
    {
        // T: DEBUG
        Debug.Log("[WebRTC] Generated IceCandidate.");

        WebRTCCandidateEvent web_rtc_candidate_event = new WebRTCCandidateEvent
        {
            candidate = candidate.Candidate,
            sdpMid = candidate.SdpMid,
            sdpMLineIndex = candidate.SdpMLineIndex ?? 0
        };

        WebSocketHandler.instance.send_msg("webrtc_candidate", JsonUtility.ToJson(web_rtc_candidate_event));
    }

    // T: TODO Is it possible to subscribe for OnOpen data channel? Is it even useful?
    private void on_data_channel(RTCDataChannel channel)
    {
        // T: DEBUG
        Debug.Log("[WebRTC] On data channel.");

        data_channel = channel;
        data_channel.OnMessage = on_message;
        data_channel.OnClose = on_data_channel_close;
    }

    private void on_data_channel_close()
    {
        // T: DEBUG
        Debug.Log("[WebRTC] Data channel closed.");
    }

    // T: TODO Remove this is only for testing
    public void test_webrtc_send_msg()
    {
        data_channel.Send("test_webrtc_send_msg");
    }

    public void recv_candidate(WebRTCCandidateEvent web_rtc_candidate_event)
    {
        RTCIceCandidateInit ice_candidate_init = new RTCIceCandidateInit
        {
            candidate = web_rtc_candidate_event.candidate,
            sdpMid = web_rtc_candidate_event.sdpMid,
            sdpMLineIndex = web_rtc_candidate_event.sdpMLineIndex
        };

        RTCIceCandidate ice_candidate = new RTCIceCandidate(ice_candidate_init);

        connection.AddIceCandidate(ice_candidate);
    }

    // T: After receiveing the offer it sets remote description, then create the answer and only
    // then it set the local description.
    public void recv_offer(WebRTCOfferEvent web_rtc_offer_event)
    {
        RTCSessionDescription desc = new RTCSessionDescription
        {
            type = RTCSdpType.Offer,
            sdp = web_rtc_offer_event.sdp
        };

        StartCoroutine(set_descriptions(desc));
    }

    private IEnumerator set_descriptions(RTCSessionDescription desc)
    {
        // T: DEBUG
        Debug.Log("[WebRTC] Received offer.");

        var result = connection.SetRemoteDescription(ref desc);
        yield return result;

        // T: DEBUG
        Debug.Log("[WebRTC] Creating answer.");

        var result2 = connection.CreateAnswer();
        yield return result2;

        // T: DEBUG
        Debug.Log("[WebRTC] Set local description.");

        RTCSessionDescription answer_desc = result2.Desc;
        var result3 = connection.SetLocalDescription(ref answer_desc);
        yield return result3;

        // T: DEBUG
        Debug.Log("[WebRTC] Sending answer.");

        // T: Send the asnwer back to the client (START)
        WebRTCAnswer web_rtc_answer = new WebRTCAnswer
        {
            sdp = answer_desc.sdp
        };
        WebSocketHandler.instance.send_msg("webrtc_answer", JsonUtility.ToJson(web_rtc_answer));
        // T: Send the asnwer back to the client (END)
    }



    private void on_message(byte[] bytes)
    {
        // T: Convert an array of bytes in a string in UTF8 format
        string text_message = System.Text.Encoding.UTF8.GetString(bytes);

        // T: DEBUG
        Debug.Log($"[WebRTC] Received message: {text_message}");
    }

    public void send_msg(string action, string value)
    {
        string msg = $"{{action:{action},value:{value}}}";
        data_channel.Send(msg);

        // data_channel.Send(msg);
    }










    void OnIceConnectionChange(RTCPeerConnection pc, RTCIceConnectionState state)
    {
        switch (state)
        {
            case RTCIceConnectionState.New:
                Debug.Log($"IceConnectionState: New");
                break;
            case RTCIceConnectionState.Checking:
                Debug.Log($"IceConnectionState: Checking");
                break;
            case RTCIceConnectionState.Closed:
                Debug.Log($"IceConnectionState: Closed");
                break;
            case RTCIceConnectionState.Completed:
                Debug.Log($"IceConnectionState: Completed");
                break;
            case RTCIceConnectionState.Connected:
                Debug.Log($"IceConnectionState: Connected");
                break;
            case RTCIceConnectionState.Disconnected:
                Debug.Log($"IceConnectionState: Disconnected");
                break;
            case RTCIceConnectionState.Failed:
                Debug.Log($"IceConnectionState: Failed");
                break;
            case RTCIceConnectionState.Max:
                Debug.Log($"IceConnectionState: Max");
                break;
            default:
                break;
        }
    }
}