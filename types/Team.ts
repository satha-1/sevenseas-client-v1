import { User } from "@/types/User" 

export interface Team {
  _id?: string; 
  name: string;
  description?: string;
  region?: string;
  memberIds: User[]; 
  assignedSiteIds?: string[]; 
  isComplete?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
