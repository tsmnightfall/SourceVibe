import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <!-- SIDEBAR -->
      <aside class="w-64 bg-white border-r border-slate-200 shadow-sm fixed h-screen overflow-y-auto z-40">
        <div class="p-6">
          <!-- Logo -->
          <div class="flex items-center gap-3 mb-8">
            <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
              SV
            </div>
            <span class="font-bold text-lg text-slate-900">SourceVibe</span>
          </div>

          <!-- Navigation Menu -->
          <nav class="space-y-1">
            <div *ngFor="let item of sidebarMenuItems" 
              (click)="activeMenu = item.id"
              [ngClass]="{
                'bg-purple-50 text-purple-700 rounded-xl shadow-sm': activeMenu === item.id,
                'text-slate-700 hover:bg-slate-50': activeMenu !== item.id
              }"
              class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 font-medium text-sm">
              <svg class="w-5 h-5" [innerHTML]="getIcon(item.icon)" fill="currentColor"></svg>
              {{ item.label }}
            </div>
          </nav>
        </div>

        <!-- User Profile Card (Bottom) -->
        <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 bg-white">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
              A
            </div>
            <div class="flex-1 text-sm">
              <p class="font-semibold text-slate-900">Alex Morgan</p>
              <p class="text-slate-500 text-xs">Project Manager</p>
            </div>
            <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </div>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 ml-64 flex flex-col overflow-hidden">
        <!-- TOP NAVBAR -->
        <nav class="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30">
          <div class="px-8 py-4 flex items-center justify-between">
            <!-- Search Box -->
            <div class="flex-1 max-w-md">
              <div class="relative">
                <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
                <input 
                  type="text" 
                  placeholder="Search tasks, projects..." 
                  class="w-full pl-10 pr-4 py-2 bg-slate-100 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200">
              </div>
            </div>

            <!-- Right Icons -->
            <div class="flex items-center gap-4 ml-8">
              <!-- Notification -->
              <button class="relative p-2 hover:bg-slate-100 rounded-lg transition-all duration-200 group">
                <svg class="w-6 h-6 text-slate-600 group-hover:text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
                </svg>
                <span class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              <!-- Message -->
              <button class="p-2 hover:bg-slate-100 rounded-lg transition-all duration-200 group">
                <svg class="w-6 h-6 text-slate-600 group-hover:text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
              </button>

              <!-- User Avatar Dropdown -->
              <button class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold hover:shadow-lg transition-all duration-200">
                A
              </button>
            </div>
          </div>
        </nav>

        <!-- SCROLLABLE CONTENT -->
        <div class="flex-1 overflow-y-auto">
          <div class="p-8">
            <!-- HERO BANNER -->
            <div class="relative bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-12 mb-8 overflow-hidden shadow-lg-soft">
              <!-- Background Glow -->
              <div class="absolute inset-0 opacity-20">
                <div class="absolute top-0 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
              </div>

              <div class="relative grid grid-cols-2 gap-8 items-center">
                <!-- Left Content -->
                <div class="text-white">
                  <h1 class="text-5xl font-bold mb-3 leading-tight">Welcome back, Alex 👋</h1>
                  <p class="text-lg text-white/90 mb-8">Manage your projects and tasks efficiently with SourceVibe</p>
                  <div class="flex gap-4">
                    <button class="px-6 py-3 bg-white text-purple-600 font-semibold rounded-lg hover:shadow-glow transition-all duration-200 transform hover:scale-105">
                      Create Project
                    </button>
                    <button class="px-6 py-3 bg-white/20 text-white font-semibold rounded-lg hover:bg-white/30 transition-all duration-200 border border-white/40">
                      Invite Team
                    </button>
                  </div>
                </div>

                <!-- Right Illustration (Floating Cards) -->
                <div class="relative h-64 flex items-center justify-center">
                  <div class="absolute w-40 h-32 bg-white rounded-2xl shadow-lg-soft p-4 transform -rotate-6 hover:rotate-0 transition-all duration-300">
                    <div class="flex items-center gap-2 mb-2">
                      <div class="w-3 h-3 rounded-full bg-green-500"></div>
                      <p class="text-sm font-semibold text-slate-900">15 Active Tasks</p>
                    </div>
                    <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div class="h-full w-3/5 bg-green-500 rounded-full"></div>
                    </div>
                  </div>
                  <div class="absolute w-40 h-32 bg-white rounded-2xl shadow-lg-soft p-4 transform rotate-6 -bottom-4 right-0 hover:rotate-0 transition-all duration-300">
                    <div class="flex items-center gap-2 mb-2">
                      <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                      <p class="text-sm font-semibold text-slate-900">8 Projects</p>
                    </div>
                    <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div class="h-full w-4/5 bg-purple-500 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- STATISTICS CARDS -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div *ngFor="let stat of statistics" 
                class="bg-white rounded-2xl p-6 shadow-soft hover:shadow-md-soft transition-all duration-300 transform hover:translate-y-[-4px]">
                <div class="flex items-start justify-between mb-4">
                  <div>
                    <p class="text-slate-600 text-sm font-medium mb-2">{{ stat.label }}</p>
                    <h3 class="text-3xl font-bold text-slate-900">{{ stat.value }}</h3>
                  </div>
                  <div [ngClass]="stat.color" class="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl">
                    📊
                  </div>
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <span [ngClass]="stat.trend > 0 ? 'text-green-600' : 'text-red-600'" class="font-semibold">
                    {{ stat.trend > 0 ? '+' : '' }}{{ stat.trend }}%
                  </span>
                  <span class="text-slate-500">vs last month</span>
                </div>
                <!-- Mini Chart -->
                <div class="mt-4 h-8 flex items-end gap-1">
                  <div class="flex-1 h-3 bg-slate-200 rounded-sm" [style.height.%]="30"></div>
                  <div class="flex-1 h-5 bg-slate-200 rounded-sm" [style.height.%]="50"></div>
                  <div class="flex-1 h-4 bg-slate-200 rounded-sm" [style.height.%]="40"></div>
                  <div class="flex-1 h-6 bg-slate-300 rounded-sm" [style.height.%]="60"></div>
                </div>
              </div>
            </div>

            <!-- PROJECT PROGRESS SECTION -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div class="lg:col-span-2">
                <div class="bg-white rounded-2xl p-6 shadow-soft">
                  <h2 class="text-xl font-bold text-slate-900 mb-6">Project Progress</h2>
                  <div class="space-y-4">
                    <div *ngFor="let project of projects" class="p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all duration-200">
                      <div class="flex items-center justify-between mb-3">
                        <div>
                          <h4 class="font-semibold text-slate-900">{{ project.name }}</h4>
                          <p class="text-sm text-slate-500">{{ project.deadline }}</p>
                        </div>
                        <span [ngClass]="project.status" class="px-3 py-1 rounded-full text-xs font-semibold">
                          {{ project.statusText }}
                        </span>
                      </div>
                      <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
                        <div [style.width.%]="project.progress" [ngClass]="project.progressColor" class="h-full rounded-full transition-all duration-500"></div>
                      </div>
                      <div class="flex items-center gap-2">
                        <div class="flex -space-x-2">
                          <div class="w-7 h-7 rounded-full bg-purple-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white">A</div>
                          <div class="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white">E</div>
                          <div class="w-7 h-7 rounded-full bg-pink-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white">D</div>
                        </div>
                        <p class="text-xs text-slate-600">+{{ project.teamSize }} members</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Sidebar -->
              <div class="space-y-6">
                <!-- Calendar Mini -->
                <div class="bg-white rounded-2xl p-6 shadow-soft">
                  <h3 class="font-bold text-slate-900 mb-4">Upcoming</h3>
                  <div class="space-y-3">
                    <div class="flex gap-3">
                      <div class="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center text-sm font-bold text-purple-600">29</div>
                      <div>
                        <p class="text-sm font-semibold text-slate-900">Team Meeting</p>
                        <p class="text-xs text-slate-500">2:00 PM</p>
                      </div>
                    </div>
                    <div class="flex gap-3">
                      <div class="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-600">30</div>
                      <div>
                        <p class="text-sm font-semibold text-slate-900">Project Deadline</p>
                        <p class="text-xs text-slate-500">Midnight</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Team Online -->
                <div class="bg-white rounded-2xl p-6 shadow-soft">
                  <h3 class="font-bold text-slate-900 mb-4">Team Online</h3>
                  <div class="space-y-3">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">A</div>
                        <div>
                          <p class="text-sm font-semibold text-slate-900">Alex</p>
                          <p class="text-xs text-slate-500">Active now</p>
                        </div>
                      </div>
                      <div class="w-2 h-2 rounded-full bg-green-500"></div>
                    </div>
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">E</div>
                        <div>
                          <p class="text-sm font-semibold text-slate-900">Emma</p>
                          <p class="text-xs text-slate-500">15 mins ago</p>
                        </div>
                      </div>
                      <div class="w-2 h-2 rounded-full bg-green-500"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- TASK BOARD (KANBAN PREVIEW) -->
            <div class="bg-white rounded-2xl p-6 shadow-soft mb-8">
              <h2 class="text-xl font-bold text-slate-900 mb-6">Quick Board</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div *ngFor="let column of kanbanColumns" class="bg-slate-50 rounded-xl p-4 min-h-96">
                  <div class="flex items-center justify-between mb-4">
                    <h3 class="font-semibold text-slate-900">{{ column.title }}</h3>
                    <span class="bg-slate-300 text-slate-700 text-xs font-bold px-2 py-1 rounded-full">{{ column.tasks.length }}</span>
                  </div>
                  <div class="space-y-3">
                    <div *ngFor="let task of column.tasks" class="bg-white rounded-lg p-3 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:translate-y-[-2px]">
                      <p class="text-sm font-semibold text-slate-900 mb-2">{{ task.title }}</p>
                      <div class="flex items-center justify-between">
                        <span [ngClass]="{
                          'bg-red-100 text-red-700': task.priority === 'high',
                          'bg-yellow-100 text-yellow-700': task.priority === 'medium',
                          'bg-blue-100 text-blue-700': task.priority === 'low'
                        }" class="text-xs font-semibold px-2 py-1 rounded">
                          {{ task.priority }}
                        </span>
                        <span class="text-xs text-slate-500">{{ task.dueDate }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- RECENT ACTIVITY -->
            <div class="bg-white rounded-2xl p-6 shadow-soft">
              <h2 class="text-xl font-bold text-slate-900 mb-6">Recent Activity</h2>
              <div class="space-y-4">
                <div *ngFor="let activity of recentActivity" class="flex gap-4 pb-4 border-b border-slate-200 last:border-0">
                  <div class="w-10 h-10 rounded-full flex-shrink-0" [ngClass]="activity.avatar"></div>
                  <div class="flex-1">
                    <p class="text-sm text-slate-900"><span class="font-semibold">{{ activity.user }}</span> {{ activity.action }}</p>
                    <p class="text-xs text-slate-500 mt-1">{{ activity.timestamp }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host {
      --scroll-behavior: smooth;
    }

    ::-webkit-scrollbar {
      width: 8px;
    }

    ::-webkit-scrollbar-track {
      background: #f1f5f9;
    }

    ::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 4px;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }
  `]
})
export class DashboardComponent implements OnInit {
  activeMenu = 'dashboard';

  sidebarMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'projects', label: 'Projects', icon: 'projects' },
    { id: 'tasks', label: 'Tasks', icon: 'tasks' },
    { id: 'teams', label: 'Teams', icon: 'teams' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar' },
    { id: 'analytics', label: 'Analytics', icon: 'analytics' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  statistics = [
    { label: 'Total Tasks', value: '142', trend: 12, color: 'bg-gradient-to-br from-purple-500 to-pink-500' },
    { label: 'Completed', value: '98', trend: 8, color: 'bg-gradient-to-br from-green-500 to-emerald-500' },
    { label: 'In Progress', value: '32', trend: 5, color: 'bg-gradient-to-br from-blue-500 to-cyan-500' },
    { label: 'Overdue', value: '12', trend: -3, color: 'bg-gradient-to-br from-orange-500 to-red-500' },
  ];

  projects = [
    { name: 'Mobile App UI', progress: 75, deadline: 'Due in 5 days', status: 'bg-blue-100 text-blue-700', statusText: 'On Track', progressColor: 'bg-blue-500', teamSize: 3 },
    { name: 'Admin Dashboard', progress: 60, deadline: 'Due in 12 days', status: 'bg-purple-100 text-purple-700', statusText: 'In Progress', progressColor: 'bg-purple-500', teamSize: 4 },
    { name: 'HR Management', progress: 45, deadline: 'Due in 20 days', status: 'bg-yellow-100 text-yellow-700', statusText: 'At Risk', progressColor: 'bg-yellow-500', teamSize: 2 },
    { name: 'E-commerce Platform', progress: 90, deadline: 'Due in 3 days', status: 'bg-green-100 text-green-700', statusText: 'Nearly Done', progressColor: 'bg-green-500', teamSize: 5 },
  ];

  kanbanColumns = [
    {
      title: 'Todo',
      tasks: [
        { title: 'Design landing page', priority: 'high', dueDate: 'Today' },
        { title: 'Set up database', priority: 'high', dueDate: 'Tomorrow' },
        { title: 'API documentation', priority: 'medium', dueDate: 'Friday' },
      ]
    },
    {
      title: 'In Progress',
      tasks: [
        { title: 'Frontend development', priority: 'high', dueDate: 'Today' },
        { title: 'Code review', priority: 'medium', dueDate: 'Tomorrow' },
      ]
    },
    {
      title: 'Review',
      tasks: [
        { title: 'Testing payment flow', priority: 'high', dueDate: 'Today' },
        { title: 'QA testing', priority: 'medium', dueDate: 'Tomorrow' },
        { title: 'Security audit', priority: 'medium', dueDate: 'Next week' },
      ]
    },
    {
      title: 'Done',
      tasks: [
        { title: 'User authentication', priority: 'high', dueDate: 'Completed' },
        { title: 'Database schema', priority: 'medium', dueDate: 'Completed' },
        { title: 'Email verification', priority: 'low', dueDate: 'Completed' },
      ]
    }
  ];

  recentActivity = [
    { user: 'Alex Morgan', action: 'completed task UI Design', timestamp: '2 hours ago', avatar: 'bg-gradient-to-br from-purple-500 to-pink-500' },
    { user: 'Emma Wilson', action: 'created new project E-commerce Platform', timestamp: '4 hours ago', avatar: 'bg-gradient-to-br from-blue-500 to-cyan-500' },
    { user: 'David Chen', action: 'updated dashboard styles and components', timestamp: '1 day ago', avatar: 'bg-gradient-to-br from-orange-500 to-red-500' },
    { user: 'Sarah Johnson', action: 'assigned task to Development Team', timestamp: '2 days ago', avatar: 'bg-gradient-to-br from-green-500 to-emerald-500' },
  ];

  ngOnInit() {
    // Animation on load
    setTimeout(() => {
      document.querySelectorAll('.animate-slide-up').forEach((el, index) => {
        (el as HTMLElement).style.animation = `slideUp 0.6s ease-out ${index * 0.1}s both`;
      });
    }, 100);
  }

  getIcon(iconName: string): string {
    const icons: { [key: string]: string } = {
      'dashboard': '<path d="M13 21H3v-2h10v2zm0-4H3v-2h10v2zm0-4H3V9h10v4zm8-2v-4h-4V7h4V3h2v4h4v2h-4v4h-2z"></path>',
      'projects': '<path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"></path>',
      'tasks': '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"></path>',
      'teams': '<path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"></path>',
      'calendar': '<path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zm-5-7h-4v4h4v-4z"></path>',
      'analytics': '<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2V17zm4 0h-2V7h2V17zm4 0h-2v-4h2V17z"></path>',
      'settings': '<path d="M19.14,12.94c0.04,-0.3 0.06,-0.61 0.06,-0.94c0,-0.32 -0.02,-0.64 -0.07,-0.94l2.03,-1.58c0.18,-0.14 0.23,-0.41 0.12,-0.64l-1.92,-3.32c-0.12,-0.22 -0.37,-0.29 -0.59,-0.22l-2.39,0.96c-0.5,-0.38 -1.03,-0.7 -1.62,-0.94L14.4,2.81c-0.04,-0.24 -0.24,-0.41 -0.48,-0.41h-3.84c-0.24,0 -0.43,0.17 -0.47,0.41L9.25,5.35C8.66,5.59 8.12,5.92 7.63,6.29L5.24,5.33c-0.22,-0.08 -0.47,0 -0.59,0.22L2.74,8.87C2.62,9.08 2.66,9.34 2.86,9.48l2.03,1.58C4.84,11.36 4.8,11.69 4.8,12c0,0.33 0.02,0.64 0.07,0.94l-2.03,1.58c-0.18,0.14 -0.23,0.41 -0.12,0.64l1.92,3.32c0.12,0.22 0.37,0.29 0.59,0.22l2.39,-0.96c0.5,0.38 1.03,0.7 1.62,0.94l0.36,2.54c0.05,0.24 0.24,0.41 0.48,0.41h3.84c0.24,0 0.44,-0.17 0.47,-0.41l0.36,-2.54c0.59,-0.24 1.13,-0.56 1.62,-0.94l2.39,0.96c0.22,0.08 0.47,0 0.59,-0.22l1.92,-3.32c0.12,-0.22 0.07,-0.5 -0.12,-0.64L19.14,12.94zM12,15.6c-1.98,0 -3.6,-1.62 -3.6,-3.6s1.62,-3.6 3.6,-3.6s3.6,1.62 3.6,3.6S13.98,15.6 12,15.6z"></path>',
    };
    return icons[iconName] || '';
  }
}
