import { useLocation } from "react-router-dom";
import { FiPlus, FiPlay, FiUpload, FiMic, FiFilm } from "react-icons/fi";

const VideoEditor = () => {
  const location = useLocation();
  const template = location.state;

  return (
    <div className="bg-[#0b0b0b] text-white h-screen flex overflow-hidden mt-[5%]">
      {/* LEFT PANEL */}
      <div className="w-[220px] bg-[#111] border-r border-zinc-800 flex flex-col">
        <div className="p-3">
          <button className="w-full bg-zinc-200 text-black py-2 rounded font-medium flex items-center justify-center gap-2">
            <FiPlus size={16} />
            Add scene
          </button>
        </div>

        {/* scenes */}
        <div className="flex-1 overflow-y-auto px-3 space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="border border-zinc-700 rounded overflow-hidden cursor-pointer hover:border-blue-500"
            >
              <img src={template.image} className="w-full h-20 object-cover" />
            </div>
          ))}
        </div>
      </div>

      {/* CENTER PANEL */}
      <div className="flex-1 flex flex-col">
        {/* preview */}
        <div className="flex-1 flex items-center justify-center bg-black">
          <div className="border border-cyan-400 shadow-lg shadow-cyan-500/20">
            <img
              src={template.image}
              className="w-[700px] h-[250px] object-cover"
            />
          </div>
        </div>

        {/* timeline */}
        <div className="h-[140px] border-t border-zinc-800 bg-[#0f0f0f] p-3">
          {/* controls */}
          <div className="flex items-center gap-3 mb-3">
            <button className="p-2 bg-zinc-800 rounded">
              <FiPlay />
            </button>

            <span className="text-gray-400 text-sm">00:00</span>
          </div>

          {/* input */}
          <div className="bg-zinc-900 border border-zinc-700 rounded p-2 text-sm text-gray-400">
            Enter the prompt with variables like {"{product_name}"}
          </div>

          {/* buttons */}
          <div className="flex gap-2 mt-3">
            <button className="bg-zinc-800 px-3 py-1 rounded flex items-center gap-2">
              <FiUpload /> Upload
            </button>

            <button className="bg-zinc-800 px-3 py-1 rounded flex items-center gap-2">
              Avatar
            </button>

            <button className="bg-zinc-800 px-3 py-1 rounded flex items-center gap-2">
              <FiMic /> Voice
            </button>

            <button className="bg-zinc-800 px-3 py-1 rounded flex items-center gap-2">
              <FiFilm /> Frame Video
            </button>

            <button className="bg-zinc-800 px-3 py-1 rounded">
              + Add Variable
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-[300px] bg-[#111] border-l border-zinc-800 p-4 overflow-y-auto">
        {/* Scene layout */}
        <div className="mb-4">
          <p className="text-sm text-gray-400 mb-2">Scene layout</p>

          <div className="flex gap-2">
            <button className="flex-1 border border-zinc-700 py-1 rounded">
              9:16
            </button>

            <button className="flex-1 border border-zinc-700 py-1 rounded">
              16:9
            </button>
          </div>
        </div>

        {/* template name */}
        <div className="mb-4">
          <p className="text-sm text-gray-400 mb-1">Template Name</p>

          <input
            defaultValue={template.title}
            className="w-full bg-zinc-900 border border-zinc-700 rounded p-2"
          />
        </div>

        {/* category */}
        <div className="mb-4">
          <p className="text-sm text-gray-400 mb-1">Category</p>

          <input
            defaultValue={template.category}
            className="w-full bg-zinc-900 border border-zinc-700 rounded p-2"
          />
        </div>

        {/* description */}
        <div className="mb-4">
          <p className="text-sm text-gray-400 mb-1">Description</p>

          <textarea
            className="w-full bg-zinc-900 border border-zinc-700 rounded p-2"
            rows={3}
          />
        </div>

        {/* assets */}
        <div>
          <p className="text-sm text-gray-400 mb-2">Uploaded Assets</p>

          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="bg-zinc-800 h-16 rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoEditor;
