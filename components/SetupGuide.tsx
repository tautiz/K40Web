import React from 'react';
import { Terminal, Box, Play, Cpu, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const SetupGuide: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-tech-950 text-slate-300 max-w-5xl mx-auto w-full font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
            <Cpu className="text-laser-500 w-8 h-8" />
            K40 "Easy Start" Setup
          </h1>
          <p className="text-slate-400 mt-2">
            Follow these simple steps to install the controller on your Raspberry Pi.
          </p>
        </div>
        <div className="bg-green-900/20 border border-green-800/50 rounded-lg px-4 py-2 flex items-center gap-2">
            <CheckCircle2 className="text-green-500 w-5 h-5" />
            <span className="text-green-100 font-medium">Docker Ready</span>
        </div>
      </div>

      <div className="grid gap-8">
        {/* STEP 1: PREPARE */}
        <section className="bg-tech-800 rounded-xl p-6 border border-slate-700 shadow-lg relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <Box className="w-32 h-32" />
           </div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="bg-laser-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
            Prepare Raspberry Pi
          </h2>
          <div className="space-y-4">
            <p>Connect your Raspberry Pi to the K40 Laser via USB.</p>
            <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
               <p className="text-sm text-slate-400 mb-2">Open the Terminal on your Raspberry Pi and clone this project:</p>
               <div className="font-mono text-xs md:text-sm text-green-400 select-all cursor-pointer hover:text-green-300 transition-colors">
                 git clone https://github.com/your-username/k40-web-controller.git<br/>
                 cd k40-web-controller
               </div>
            </div>
          </div>
        </section>

        {/* STEP 2: RUN */}
        <section className="bg-tech-800 rounded-xl p-6 border border-slate-700 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Play className="w-32 h-32" />
           </div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="bg-laser-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
            Run Installer
          </h2>
          <div className="space-y-4">
            <p>Run the automatic setup script. This will install Docker (if missing), build the app, and start the controller.</p>
            <div className="bg-black p-4 rounded-lg border-l-4 border-laser-500 shadow-inner">
               <code className="font-mono text-sm text-yellow-400">
                 sudo bash setup.sh
               </code>
            </div>
            <p className="text-sm text-slate-400 italic">
               Note: This process may take 5-10 minutes the first time as it builds the environment.
            </p>
          </div>
        </section>

         {/* STEP 3: ACCESS */}
        <section className="bg-gradient-to-br from-indigo-900/20 to-tech-800 rounded-xl p-6 border border-indigo-500/30 shadow-lg">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
            Start Cutting
          </h2>
          <p className="mb-4">Once the script finishes, open your browser on any device connected to the same WiFi.</p>
          
          <div className="grid md:grid-cols-2 gap-4">
             <div className="bg-slate-900 p-4 rounded-lg text-center border border-slate-700">
                <div className="text-slate-400 text-xs uppercase font-bold mb-1">Local Address</div>
                <div className="text-xl font-mono text-indigo-400">http://raspberrypi.local</div>
             </div>
             <div className="bg-slate-900 p-4 rounded-lg text-center border border-slate-700">
                <div className="text-slate-400 text-xs uppercase font-bold mb-1">IP Address</div>
                <div className="text-xl font-mono text-indigo-400">http://192.168.1.X</div>
             </div>
          </div>
        </section>

        {/* TROUBLESHOOTING */}
        <section className="mt-8 border-t border-slate-800 pt-8">
            <h3 className="text-lg font-semibold text-slate-400 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Troubleshooting
            </h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-500">
                <div className="p-3 bg-slate-900/50 rounded">
                    <strong className="text-slate-300 block mb-1">USB Permissions Error?</strong>
                    The script tries to give access, but if it fails, try unplugging and replugging the USB cable.
                </div>
                <div className="p-3 bg-slate-900/50 rounded">
                    <strong className="text-slate-300 block mb-1">Laser not moving?</strong>
                    Ensure the K40 is turned ON before starting the software. Check if the "Laser Switch" is active.
                </div>
            </div>
        </section>
      </div>
      <div className="h-20"></div>
    </div>
  );
};