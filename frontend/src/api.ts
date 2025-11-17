export const API_BASE_URL = 'http://localhost:8000/api';

export type Transcription = {
  id: number;
  text: string;
  model_used: string;
  duration_seconds: number | null;
  created_at: string;
}

export type Episode = {
  id: number;
  title: string;
  audio_file: string;
  status: 'uploaded' | 'processing' | 'done' | 'error';
  created_at: string;
  transcription: Transcription | null;
}

export type PaginatedEpisodes = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Episode[];
}

export const fetchEpisodes = async (page: number = 1): Promise<PaginatedEpisodes> => {
  console.log("y4eoo")
  const res = await fetch(`${API_BASE_URL}/episodes/?page=${page}`);
  console.log("res:", res)
  if (!res.ok) {
    throw new Error("Failed to fetch episodes");
  }
  return res.json();
}

export const uploadEpisode = async (title: string, file: File): Promise<Episode> => {
  const formData = new FormData();
  formData.append("title", title);
  formData.append("audio_file", file);

  const res = await fetch(`${API_BASE_URL}/episodes/`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => {});
    console.error("Upload error:", errorBody);
    throw new Error("Failed to upload episode");
  }

  return res.json();
}

export const transcribeEpisode = async (id: number): Promise<Transcription> => {
  const res = await fetch(`${API_BASE_URL}/episodes/${id}/transcribe/`, {
    method: 'POST',
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => {});
    console.error("Transcription error:", errorBody);
    const msg =
      (errorBody && errorBody.detail) || "Failed to transcribe episode";

    throw new Error(msg);
  }

  return res.json();
}
