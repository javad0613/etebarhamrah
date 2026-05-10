import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X } from "lucide-react";

interface Story {
  id: string;
  title: string;
  image_url: string;
  content: string;
  link_url?: string;
}

const StoriesBar = () => {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    const { data } = await supabase
      .from("stories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    setStories(data || []);
  };

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {stories.map((story) => (
          <button
            key={story.id}
            onClick={() => setSelectedStory(story)}
            className="flex flex-col items-center gap-2 flex-shrink-0 group"
          >
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-2 border-primary p-1 group-hover:border-accent transition-colors">
                <img
                  src={story.image_url}
                  alt={story.title}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
            <span className="text-xs text-center max-w-[80px] truncate">
              {story.title}
            </span>
          </button>
        ))}
      </div>

      <Dialog open={!!selectedStory} onOpenChange={() => setSelectedStory(null)}>
        <DialogContent className="max-w-md p-0 bg-transparent border-0">
          {selectedStory && (
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-primary/90 to-accent/90 backdrop-blur">
              <button
                onClick={() => setSelectedStory(null)}
                className="absolute top-4 left-4 z-10 bg-background/20 backdrop-blur rounded-full p-2 hover:bg-background/40 transition-colors"
              >
                <X className="h-5 w-5 text-white" />
              </button>
              <img
                src={selectedStory.image_url}
                alt={selectedStory.title}
                className="w-full h-96 object-cover opacity-50"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center p-8">
                  <h3 className="text-3xl font-bold text-white mb-4">
                    {selectedStory.title}
                  </h3>
                  <p className="text-xl text-white/90">
                    {selectedStory.content}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default StoriesBar;
