import CreateRoom from "./components/CreateRoom";
import { Routes,Route } from 'react-router-dom'
import JoinRoom from "./components/JoinRoom";
import RoomPage from "./components/RoomPage";
import Home from "./components/Home";

export default function App(){
  return (
    <Routes>
      <Route path="/" element={<Home/>}></Route>
      <Route path="/createroom" element ={<CreateRoom/>}></Route>
      <Route path="/joinroom" element={<JoinRoom/>}></Route>
      <Route path="/room/:roomId" element={<RoomPage/>}></Route>
    </Routes>
  )
}