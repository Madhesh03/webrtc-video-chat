import {useEffect, useRef, useState } from "react";
import { FaMicrophone, FaMicrophoneSlash, FaVideo, FaVideoSlash, FaPaperPlane, FaPhoneSlash} from "react-icons/fa";

export default function RemoteVideo({ userId, user }) {
  const videoEl = useRef(null);

  useEffect(() => {
    if (videoEl.current && user.stream) {
      videoEl.current.srcObject = user.stream;
      videoEl.current.play().catch(() => {});
    }
  }, [user.stream]);    

  return (
    <div className="RemoteVideo">
      <video ref={videoEl} autoPlay playsInline />
      <span className="video-name-badge">{user.username}</span>
      <div>
        {user.micEnabled
          ? <FaMicrophone size={18} />
          : <FaMicrophoneSlash size={18} style={{ color: 'red' }} />}
        {user.camEnabled
          ? <FaVideo size={18} />
          : <FaVideoSlash size={18} style={{ color: 'red' }} />}
      </div>
    </div>
  );
}