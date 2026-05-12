import {useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Peer from 'simple-peer/simplepeer.min.js';
import { socket } from "../socket";
import { FaMicrophone, FaMicrophoneSlash, FaVideo, FaVideoSlash, FaPaperPlane, FaPhoneSlash} from "react-icons/fa";

export default function RoomPage(){

    const {roomId:paramRoomId} = useParams();
    const navigate = useNavigate();
    const reduxRoomId = useSelector(state => state.room.roomId);
    
    const roomId = reduxRoomId || paramRoomId;
    const userData = useSelector(state => state.room);
    const VideoElementRef = useRef(null);
    const audioRef = useRef(null);
    const videoRef = useRef(null);
    const remoteVideosRef = useRef({});
    const streamRef = useRef(null);
    const peersRef = useRef({});
    
    const [micEnabled,setMicEnabled] = useState(false);
    const [camEnabled,setCamEnabled] = useState(true);
    const [remoteUsers, setRemoteUsers] = useState({});
    const [chatInput,setChatInput] = useState('');
    const [messages,setMessages] = useState([]);
    const [mediaStatus, setMediaStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [errorMessage, setErrorMessage] = useState('');
    
    const createPeerConnection = (userId,username,isInitiator) => {
                    const peer = new Peer({
                        initiator:isInitiator,
                        trickle:false,
                        stream: streamRef.current
                    });

                    peersRef.current[userId] = peer;

                    peer.on('signal',(data) => {
                        console.log('sending signal to ',data);
                        socket.emit('conn-signal',{userId,signaldata:data});
                    })

                    peer.on('stream',(remotestream) => {
                        console.log('received stream from',username);
                        setRemoteUsers(prev => ({...prev, [userId]:{
                            username,
                            micEnabled:true,
                            camEnabled:true,
                            stream:remotestream
                        }
                        }))
                    })

                    peer.on('data', (data) => {
                        const message = JSON.parse(data);

                        if(message.type === 'mic-toggle'){
                            setRemoteUsers(prev => ({
                                ...prev,
                                [userId]:{
                                    ...prev[userId],micEnabled:message.enabled
                                }
                            }))
                        }
                        if(message.type === 'cam-toggle'){
                            setRemoteUsers(prev => ({
                                ...prev,
                                [userId]:{
                                    ...prev[userId],
                                    camEnabled:message.enabled
                                }
                            }))
                        }
                        if(message.type === 'message'){
                            setMessages(prev => [...prev,message])
                        }
                    })

                    peer.on('error', (err) => {
                        console.error('Peer error:', err);
                    });
                    peer.on('connect',()=>{
                        console.log('Peer connected successfully');

                        peer.send(JSON.stringify({
                            type:'mic-toggle',
                            enabled:audioRef.current.enabled
                        }));

                        peer.send(JSON.stringify({
                            type:'cam-toggle',
                            enabled:videoRef.current.enabled
                        }))
                    })

    }
    useEffect(() => {
        const getMedia = async () =>{
            try{
                const stream = await navigator.mediaDevices.getUserMedia({
                    video:true,
                    audio:true
                });

                streamRef.current = stream;

                audioRef.current = stream.getAudioTracks()[0];
                audioRef.current.enabled = micEnabled;

                videoRef.current = stream.getVideoTracks()[0];
                videoRef.current.enabled = camEnabled;
                
                socket.on('existing-users',(existingUsers) => {
                    existingUsers.forEach(user => {
                        createPeerConnection(user.id,user.username,true);
                    });
                })

                socket.on('user-joined',(username)=>{
                    console.log(`User ${username} joined `)
                })

                socket.on('conn-prepare',({userId,username}) => {
                    console.log(`User ${username} is joining, prepare for connection`);
                    createPeerConnection(userId,username,false);
                })

                socket.on('conn-signal',({userId,signaldata}) => {
                    if (peersRef.current[userId]) {
                        peersRef.current[userId].signal(signaldata);
                    } else {
                        console.warn('Peer not found for userId:', userId);
                    }
                })

                socket.on('user-disconnected',({disconnectId}) => {
                    if(peersRef.current[disconnectId]){
                        peersRef.current[disconnectId].destroy();
                    }
                    delete peersRef.current[disconnectId];
                    setRemoteUsers(prev => {
                        const updated = {...prev};
                        delete updated[disconnectId];
                        return updated;
                    });

                })

            if (!userData.isHost && roomId) {
                socket.emit('join-room', {
                    roomId: roomId,
                    username: userData.username
                });
            }
                if (VideoElementRef.current) {
                VideoElementRef.current.srcObject = stream;
                }
                setMediaStatus('ready');
            }catch(err){
                console.log('Permission error',err);
                setMediaStatus('error');
                if (err.name === 'NotAllowedError') {
                    setErrorMessage('Camera and microphone access was denied. Please allow permissions and try again.');
                } else if (err.name === 'NotFoundError') {
                    setErrorMessage('No camera or microphone found on this device.');
                } else {
                    setErrorMessage('Could not access your camera or microphone.');
                }
            }
        }
        getMedia();

        return () => {
            socket.off('user-joined');
            socket.off('conn-prepare');
            socket.off('conn-init');
            socket.off('conn-signal');
            socket.off('existing-users');
            socket.off('user-disconnected');

            streamRef.current?.getTracks().forEach(track => track.stop());

            Object.values(peersRef.current).forEach(peer => peer.destroy());
            peersRef.current = {};
        };
    },[])  

    const toggleMic = () =>{
        const newState = !micEnabled;

        setMicEnabled(newState);

        if(audioRef.current){
            audioRef.current.enabled = newState;
        }

        Object.values(peersRef.current).forEach(peer => {
            if(peer.connected){
                peer.send(JSON.stringify({
                    type: 'mic-toggle',
                    enabled: newState
                }))
            }
        })
    }

    const toggleCam = () => {
        const newState = !camEnabled;

        setCamEnabled(newState);

        if(videoRef.current){
            videoRef.current.enabled = newState;
        }

        Object.values(peersRef.current).forEach(peer => {
            if(peer.connected){
                peer.send(JSON.stringify({
                    type: 'cam-toggle',
                    enabled: newState
                }))
            }
        })
    }

    const sendMessage = () =>{
        const chat = {
            type : 'message',
            text : chatInput,
            sender : userData.username
        };
        setMessages(prev => [...prev, chat]);
        Object.values(peersRef.current).forEach(peer => {
            if(peer.connected){
                peer.send(JSON.stringify(chat));
                console.log(messages);
                setChatInput('');
            }
        })
    }

    const endCall = () => {
        socket.disconnect();
        setTimeout(() => {
            navigate('/')
        }, 300);
    }

    if (mediaStatus === 'loading') {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>Requesting camera & microphone...</p>
            </div>
        );
    }

    if (mediaStatus === 'error') {
        return (
            <div className="error-screen">
                <div className="error-icon">⚠️</div>
                <h2>Can't access camera</h2>
                <p>{errorMessage}</p>
                <button onClick={() => navigate('/')}>Go back home</button>
            </div>
        );
    }
return (
    <div className="room-shell">

        <div className="video-grid">
            <div className="localVideo">
                <video ref={VideoElementRef} autoPlay playsInline muted></video>
                <div>
                    {micEnabled ?
                        <FaMicrophone size={24} onClick={toggleMic} />
                        :
                        <FaMicrophoneSlash size={24} onClick={toggleMic} style={{ color: 'red' }} />
                    }
                    {camEnabled ?
                        <FaVideo size={24} onClick={toggleCam} />
                        :
                        <FaVideoSlash size={24} onClick={toggleCam} style={{ color: 'red' }} />
                    }
                </div>
            </div>

            {Object.keys(remoteUsers).length === 0 && (
                <div className="waiting-banner">
                    <div className="waiting-dot"></div>
                    Waiting for others to join...
                </div>
            )}

            {Object.entries(remoteUsers).map(([userId, user]) => (
                <div className="RemoteVideo" key={userId}>
                    <video ref={el => {
                        if (el && user.stream) {
                            el.srcObject = user.stream;
                            el.play();
                        }
                    }} autoPlay playsInline></video>
                    <div>
                        {user.micEnabled ?
                            <FaMicrophone size={24} />
                            :
                            <FaMicrophoneSlash size={24} style={{ color: 'red' }} />
                        }
                        {user.camEnabled ?
                            <FaVideo size={24} />
                            :
                            <FaVideoSlash size={24} style={{ color: 'red' }} />
                        }
                    </div>
                </div>
            ))}

        </div> 

        <div className="chat-container">
            <div className="show-messages">
            {messages.map((message, index) => (
                <div key={index} className={message.sender === userData.username ? 'self' : ''}>
                    <p style={{ color: 'white' }}>{message.text}</p>
                    <p>{message.sender}</p>
                </div>
            ))}
            </div>
            <div className="chat-input-row">
                <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} />
                <FaPaperPlane size={24} onClick={sendMessage} />
            </div>
        </div>

        <button onClick={endCall}>
            <FaPhoneSlash size={20} />
        </button>

    </div>
)
}