import { useEffect, useRef } from "react";
import { FaMicrophoneSlash } from "react-icons/fa";

export default function RemoteVideo({ user }) {
  const videoEl = useRef(null);

  useEffect(() => {
    if (videoEl.current && user.stream) {
      videoEl.current.srcObject = user.stream;
      videoEl.current.play().catch(() => {});
    }
  }, [user.stream]);

  const initial = (user.username || '?').trim().charAt(0).toUpperCase();

  return (
    <div className="tile">
      <video ref={videoEl} autoPlay playsInline />
      {!user.camEnabled && (
        <div className="tile-avatar"><span>{initial}</span></div>
      )}
      <div className="tile-bar">
        <span className="tile-name">{user.username}</span>
        {!user.micEnabled && <FaMicrophoneSlash className="tile-mic-off" size={13} />}
      </div>
    </div>
  );
}
