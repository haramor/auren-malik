import { useSession } from "next-auth/react";

export default function useCurrentUser() {
  const session = useSession();
  
  // Add debugging for production issues
  if (typeof window !== 'undefined') {
    console.log("🔍 useCurrentUser:", { 
      status: session.status, 
      user: session.data?.user ? { 
        id: session.data.user.id, 
        email: session.data.user.email 
      } : null 
    });
  }
  
  return session.data?.user;
}
