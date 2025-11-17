import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import {
  Episode,
  fetchEpisodes,
  uploadEpisode,
  transcribeEpisode,
} from './api';

function App() {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const loadEpisodes = async (page: number = 1) => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchEpisodes(page);

      setEpisodes(data.results);
      setCurrentPage(page);
      setHasNextPage(Boolean(data.next));
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load episode");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEpisodes(1);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] | null;
    setFile(f);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (!file) {
      setError("Audio file is required");
      return;
    }

    try {
      setUploading(true);
      setError(null);
      const newEpisode = await uploadEpisode(title, file);

      // Preprend the new episode to the list
      setEpisodes((prev) => [newEpisode, ...prev]);
      setTitle("");
      setFile(null);
      (document.getElementById("audio-file-input") as HTMLInputElement).value = "";
    } catch (err: any) {
      setError(err.message || "Failed to upload episode");
    } finally {
      setUploading(false);
    }
  };

  const handleTranscribe = async (episodeId: number) => {
    try {
      setError(null);
      // Optimistically set status to processing
      setEpisodes((prev) =>
        prev.map((ep) =>
          ep.id === episodeId ? { ...ep, status: 'processing' } : ep
      ));

      const transcription = await transcribeEpisode(episodeId);
      setEpisodes((prev) =>
        prev.map((ep) =>
          ep.id === episodeId ? {
            ...ep, status: "done", transcription
          } : ep)
       );
       setSelectedEpisodeId(episodeId);
    } catch (err: any) {
      setError(err.message || 'Failed to transcribe episode');
      // Reset status back to uploaded or error
      setEpisodes((prev) =>
        prev.map((ep) => ep.id === episodeId ? { ...ep, status: "error" } : ep ));
    }
  };

  const selectedEpisode = episodes.find((ep) => ep.id === selectedEpisodeId);

  return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "1.5rem" }}>
      <h1>🎧 Podcast Transcriber</h1>
      <p>Backend: http://localhost:8000/api</p>

      {error && (
        <div
          style={{
            background: "#ffe5e5",
            color: "#a00",
            padding: "0.75rem 1rem",
            borderRadius: 8,
            marginBottom: "1rem",
          }}
        >
          {error}
        </div>
      )}

      {/* Upload form */}
      <section
        style={{
          border: "1px solid #ddd",
          borderRadius: 8,
          padding: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <h2>Upload new episode</h2>
        <form onSubmit={handleUpload}>
          <div style={{ marginBottom: "0.75rem" }}>
            <label>
              Title
              <br />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: "100%", padding: "0.5rem", marginTop: 4 }}
                placeholder="My first episode"
              />
            </label>
          </div>
          <div style={{ marginBottom: "0.75rem" }}>
            <label>
              Audio file
              <br />
              <input
                id="audio-file-input"
                type="file"
                accept=".mp3,.wav,.m4a,.flac"
                onChange={handleFileChange}
                style={{ marginTop: 4 }}
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={uploading}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
            }}
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </form>
      </section>

      {/* Episodes list */}
      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.75rem",
          }}
        >
          <h2>Episodes</h2>
          <button
            onClick={() => loadEpisodes(currentPage)}
            disabled={loading}
            style={{
              padding: "0.35rem 0.75rem",
              borderRadius: 6,
              border: "1px solid #ccc",
              cursor: "pointer",
            }}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {episodes.length === 0 ? (
          <p>No episodes yet. Upload one above.</p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "1rem",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid #ddd",
                    padding: "0.5rem",
                  }}
                >
                  Title
                </th>
                <th
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid #ddd",
                    padding: "0.5rem",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid #ddd",
                    padding: "0.5rem",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {episodes.map((ep) => (
                <tr key={ep.id}>
                  <td
                    style={{
                      borderBottom: "1px solid #f2f2f2",
                      padding: "0.5rem",
                    }}
                  >
                    {ep.title}
                  </td>
                  <td
                    style={{
                      borderBottom: "1px solid #f2f2f2",
                      padding: "0.5rem",
                      textTransform: "capitalize",
                    }}
                  >
                    {ep.status}
                  </td>
                  <td
                    style={{
                      borderBottom: "1px solid #f2f2f2",
                      padding: "0.5rem",
                    }}
                  >
                    <button
                      onClick={() => window.open(ep.audio_file, "_blank")}
                      style={{
                        marginRight: 8,
                        padding: "0.25rem 0.5rem",
                        borderRadius: 6,
                        border: "1px solid #ccc",
                        cursor: "pointer",
                      }}
                    >
                      Open audio
                    </button>

                    <button
                      onClick={() => handleTranscribe(ep.id)}
                      disabled={ep.status === "processing"}
                      style={{
                        marginRight: 8,
                        padding: "0.25rem 0.5rem",
                        borderRadius: 6,
                        border: "1px solid #ccc",
                        cursor:
                          ep.status === "processing" ? "not-allowed" : "pointer",
                      }}
                    >
                      {ep.status === "processing"
                        ? "Transcribing..."
                        : "Transcribe"}
                    </button>

                    <button
                      onClick={() =>
                        setSelectedEpisodeId(
                          selectedEpisodeId === ep.id ? null : ep.id
                        )
                      }
                      disabled={!ep.transcription}
                      style={{
                        padding: "0.25rem 0.5rem",
                        borderRadius: 6,
                        border: "1px solid #ccc",
                        cursor: ep.transcription ? "pointer" : "not-allowed",
                      }}
                    >
                      View transcription
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination (simple) */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            disabled={currentPage === 1 || loading}
            onClick={() => loadEpisodes(currentPage - 1)}
            style={{
              padding: "0.35rem 0.75rem",
              borderRadius: 6,
              border: "1px solid #ccc",
              cursor:
                currentPage === 1 || loading ? "not-allowed" : "pointer",
            }}
          >
            Prev
          </button>
          <span style={{ alignSelf: "center" }}>Page {currentPage}</span>
          <button
            disabled={!hasNextPage || loading}
            onClick={() => loadEpisodes(currentPage + 1)}
            style={{
              padding: "0.35rem 0.75rem",
              borderRadius: 6,
              border: "1px solid #ccc",
              cursor:
                !hasNextPage || loading ? "not-allowed" : "pointer",
            }}
          >
            Next
          </button>
        </div>
      </section>

      {/* Transcription viewer */}
      {selectedEpisode && selectedEpisode.transcription && (
        <section
          style={{
            marginTop: "2rem",
            borderTop: "1px solid #ddd",
            paddingTop: "1rem",
          }}
        >
          <h2>Transcription: {selectedEpisode.title}</h2>
          <pre
            style={{
              background: "#f7f7f7",
              padding: "1rem",
              borderRadius: 8,
              whiteSpace: "pre-wrap",
              fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
            }}
          >
            {selectedEpisode.transcription.text}
          </pre>
        </section>
      )}
    </div>
  );
}
export default App
