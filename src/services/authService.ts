import { api } from '@/lib/api';
export interface Comment{id:string;userId:string;userName:string;content:string;createdAt:string;}
export interface Post{id:string;userId:string;userName:string;userRole:string;content:string;image?:string;videoUrl?:string;likes:string[];comments:Comment[];createdAt:string;}
export interface PollOption{id:string;text:string;votes:string[];}
export interface Poll{id:string;question:string;options:PollOption[];createdBy:string;createdByName:string;createdAt:string;active:boolean;expiresAt?:string;}
const POSTS_KEY='aps_posts',POLLS_KEY='aps_polls';
const cache=<T>(key:string,value:T)=>{localStorage.setItem(key,JSON.stringify(value));return value};
class CommunityService{
 getPosts():Post[]{try{return JSON.parse(localStorage.getItem(POSTS_KEY)||'[]')}catch{return[]}}
 getPolls():Poll[]{try{return JSON.parse(localStorage.getItem(POLLS_KEY)||'[]')}catch{return[]}}
 async refreshPosts(){return cache(POSTS_KEY,await api<Post[]>('/posts'));}
 async refreshPolls(){return cache(POLLS_KEY,await api<Poll[]>('/polls'));}
 async createPost(_userId:string,_userName:string,_userRole:string,content:string,image?:string,videoUrl?:string){const post=await api<Post>('/posts',{method:'POST',body:JSON.stringify({content,image,videoUrl})});cache(POSTS_KEY,[post,...this.getPosts().filter(p=>p.id!==post.id)]);return post;}
 async deletePost(postId:string,_userId?:string,_isAdmin?:boolean){await api(`/posts/${postId}`,{method:'DELETE'});cache(POSTS_KEY,this.getPosts().filter(p=>p.id!==postId));return true;}
 async toggleLike(postId:string,_userId?:string){await api(`/posts/${postId}/like`,{method:'POST'});await this.refreshPosts();return true;}
 async addComment(postId:string,_userId:string,_userName:string,content:string){await api(`/posts/${postId}/comments`,{method:'POST',body:JSON.stringify({content})});await this.refreshPosts();return true;}
 async deleteComment(postId:string,commentId:string,_userId?:string,_isAdmin?:boolean){await api(`/posts/${postId}/comments/${commentId}`,{method:'DELETE'});await this.refreshPosts();return true;}
 async createPoll(question:string,options:string[],_createdBy?:string,_createdByName?:string){const poll=await api<Poll>('/polls',{method:'POST',body:JSON.stringify({question,options})});await this.refreshPolls();return poll;}
 async voteOnPoll(pollId:string,optionId:string,_userId?:string){await api(`/polls/${pollId}/vote`,{method:'POST',body:JSON.stringify({optionId})});await this.refreshPolls();return true;}
 async removeVote(pollId:string){await api(`/polls/${pollId}/vote`,{method:'DELETE'});await this.refreshPolls();return true;}
 async deletePoll(pollId:string){await api(`/polls/${pollId}`,{method:'DELETE'});await this.refreshPolls();return true;}
 async setPollStatus(pollId:string,active:boolean){await api(`/polls/${pollId}/status`,{method:'PATCH',body:JSON.stringify({active})});await this.refreshPolls();return true;}
 async togglePollStatus(pollId:string){const poll=this.getPolls().find(p=>p.id===pollId);if(!poll)return false;return this.setPollStatus(pollId,!poll.active);}
}
export const authService=new CommunityService();
