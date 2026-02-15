
import React from 'react';

export interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  icon: React.ReactNode;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  avatar: string;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  image: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}
