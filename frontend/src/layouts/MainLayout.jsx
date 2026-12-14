
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { MusicPlayerProvider } from "../context/MusicPlayerContext";

function MainLayout() {
    return (
        <MusicPlayerProvider>
            <div className="min-h-screen bg-[#101014] text-white flex flex-col md:flex-row">
                <Sidebar />

                <main className="flex-1 min-w-0 p-5 pt-24 md:p-8 pb-40">
                    <Outlet />
                </main>
            </div>
        </MusicPlayerProvider>
    );
}

export default MainLayout;
