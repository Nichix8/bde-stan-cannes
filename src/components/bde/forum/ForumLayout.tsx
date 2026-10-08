import { useState } from "react";
import { MessageSquare, ShieldAlert } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForumPosts } from "@/hooks/use-bde-data";
import type { ForumPost } from "@/lib/bde-modules-mock";

function PostItem({ post }: { post: ForumPost }) {
  return (
    <article className="flex gap-4 py-5">
      <Avatar>
        <AvatarFallback className={post.anonymous ? "bg-background/10 text-current" : ""}>
          {post.anonymous ? "?" : post.author.slice(0, 1)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <strong>{post.anonymous ? post.author : `${post.author} - ${post.track}`}</strong>
          <span className="ml-2 text-xs opacity-60">{post.createdAt}</span>
        </p>
        <p className="mt-1 text-sm leading-6">{post.content}</p>
        <Button variant="ghost" size="sm" className="mt-2 -ml-2 h-8">
          <MessageSquare /> {post.comments} commentaires
        </Button>
      </div>
    </article>
  );
}

export function AnonymousFeed({ posts }: { posts: ForumPost[] }) {
  return (
    <div className="dark overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-2xs">
      <div className="sticky top-14 z-10 flex items-start gap-3 border-b border-border bg-muted/60 p-4 text-sm">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" />
        Ce forum est anonyme pour les autres élèves, mais modéré par le BDE en cas de débordement.
      </div>
      <div className="divide-y divide-border px-5">
        {posts.length ? (
          posts.map((p) => (
            <PostItem key={p.id} post={p} />
          ))
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Aucun message anonyme pour l'instant.
          </p>
        )}
      </div>
    </div>
  );
}

export function ForumLayout() {
  const { data = [] } = useForumPosts();
  const [tab, setTab] = useState("classique");
  const classicPosts = data.filter((p) => !p.anonymous);
  const anonymousPosts = data.filter((p) => p.anonymous);

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList>
        <TabsTrigger value="classique">Forum Classique</TabsTrigger>
        <TabsTrigger value="anonyme">Forum Anonyme</TabsTrigger>
      </TabsList>
      <TabsContent value="classique" className="mt-4">
        {classicPosts.length ? (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border/80 bg-card px-5 shadow-2xs">
            {classicPosts.map((p) => (
              <PostItem key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card/60 p-8 text-center text-sm text-muted-foreground">
            Aucun message dans le forum pour l'instant.
          </div>
        )}
      </TabsContent>
      <TabsContent value="anonyme" className="mt-4">
        <AnonymousFeed posts={anonymousPosts} />
      </TabsContent>
    </Tabs>
  );
}
