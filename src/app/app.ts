import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { JobService, Job, JobCategory } from './job.service';

const iconUrls = {
  it: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  service: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  retail: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  other: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png',
  home: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
  shadow: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png'
};

function createIcon(url: string): L.Icon {
  return L.icon({
    iconUrl: url,
    shadowUrl: iconUrls.shadow,
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  });
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ui-panel">
      <h2>JobMap: Франківськ</h2>
      
      <div class="search-box">
        <input type="text" [(ngModel)]="searchQuery" (input)="filterJobs()" placeholder="🔍 Пошук (АТБ, IT)...">
      </div>

      <div class="section filter-section">
        <p>🏠 <b>Фільтр відстані:</b> Клікніть на карту.</p>
        <div class="controls-row">
          <select [(ngModel)]="transportMode" (change)="filterJobs()" class="transport-select">
            <option value="walking">🏃 Пішки</option>
            <option value="bicycle">🚴 Вело</option>
            <option value="car">🚗 Авто</option>
          </select>
          <input type="number" [(ngModel)]="maxTime" (change)="filterJobs()" placeholder="30" class="time-input">
          <span>хв</span>
        </div>
         <div class="legend"><small>🔵 IT | 🔴 Послуги | 🟢 Торгівля</small></div>
        <button (click)="resetFilter()" class="btn-reset">Скинути всі фільтри</button>
      </div>
      <hr>
      
      <div class="section list-section">
        <h3>Знайдено: {{filteredJobs.length}}</h3>
        <div class="job-list" *ngIf="filteredJobs.length > 0; else noJobs">
           <div *ngFor="let job of filteredJobs" class="job-item" (click)="flyToJob(job)">
              <div class="job-header">
                <strong>{{job.title}}</strong>
                <span class="salary">{{job.salary}}</span>
              </div>
              <div class="job-company">{{job.company}}</div>
           </div>
        </div>
        <ng-template #noJobs><p style="color: grey; text-align: center;">Нічого не знайдено :(</p></ng-template>
      </div>
      <hr>

      <div class="section add-section">
        <h3>➕ Додати вакансію</h3>
        <p class="hint">ПКМ на карті для вибору місця.</p>
        
        <input type="text" [(ngModel)]="newJob.title" placeholder="Посада">
        <select [(ngModel)]="newJob.category">
            <option value="other" disabled selected>Категорія</option>
            <option value="it">IT</option>
            <option value="service">Послуги</option>
            <option value="retail">Торгівля</option>
        </select>
        <input type="text" [(ngModel)]="newJob.company" placeholder="Компанія">
        <input type="text" [(ngModel)]="newJob.phone" placeholder="Телефон (+380...)">
        
        <textarea [(ngModel)]="newJob.description" placeholder="Опис..."></textarea>
        <input type="text" [(ngModel)]="newJob.salary" placeholder="Зарплата">
        
        <div *ngIf="newJob.lat" class="coords">📍 Координати вибрано!</div>
        
        <button (click)="addNewJob()" [disabled]="!newJob.lat || !newJob.title || !newJob.category" class="btn-add">
          Створити
        </button>
      </div>
    </div>

    <div id="map"></div>
  `,
  styles: [`
    #map { height: 100vh; width: 100%; z-index: 1; }
    .ui-panel {
      position: absolute; top: 15px; right: 15px; width: 320px;
      background: white; padding: 20px; border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.25); z-index: 1000;
      font-family: 'Segoe UI', sans-serif; max-height: 90vh; overflow-y: auto;
    }
    h2 { margin-top: 0; font-size: 22px; color: #2c3e50; }
    h3 { font-size: 16px; margin: 10px 0 5px; color: #34495e; }
    .search-box input { padding: 10px; border: 2px solid #3498db; border-radius: 6px; width: 100%; box-sizing: border-box; font-size: 14px; margin-bottom: 10px; }
    .controls-row { display: flex; gap: 8px; align-items: center; margin-bottom: 10px; }
    input, textarea, select { padding: 8px; border: 1px solid #bdc3c7; border-radius: 6px; box-sizing: border-box; width: 100%; margin-bottom: 8px; }
    .transport-select { flex: 2; } .time-input { flex: 1; }
    textarea { height: 50px; resize: vertical; }
    button { width: 100%; padding: 10px; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; }
    .btn-reset { background: #95a5a6; color: white; }
    .btn-add { background: #2ecc71; color: white; } .btn-add:disabled { background: #bdc3c7; }
    .job-list { max-height: 180px; overflow-y: auto; border: 1px solid #eee; border-radius: 6px; }
    .job-item { padding: 10px; border-bottom: 1px solid #eee; cursor: pointer; } .job-item:hover { background: #f0f8ff; }
    .job-header { display: flex; justify-content: space-between; align-items: center; }
    .job-company { font-size: 12px; color: #7f8c8d; margin-top: 2px; }
    .salary { color: #27ae60; font-weight: bold; font-size: 13px; }
    .hint { font-size: 12px; color: #7f8c8d; } .coords { color: #27ae60; font-weight: bold; font-size: 12px; }
    .legend { text-align: center; margin-bottom: 10px; color: #555; font-size: 12px; }
    hr { border: 0; border-top: 1px solid #eee; margin: 15px 0; }
  `]
})
export class AppComponent implements OnInit {
  private map!: L.Map;
  private markersMap = new Map<number, L.Marker>();
  homeMarker: L.Marker | null = null;
  private circleLayer: L.Circle | null = null;
  transportMode: string = 'walking';
  maxTime: number = 30;
  searchQuery: string = '';
  filteredJobs: Job[] = [];
  newJob: Partial<Job> = { category: 'other' };

  constructor(private jobService: JobService) {}

  ngOnInit(): void {
    this.initMap();
    this.jobService.jobs$.subscribe(() => this.filterJobs());
  }

  private initMap(): void {
    this.map = L.map('map').setView([48.9226, 24.7111], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: 'JobMap' }).addTo(this.map);
    this.map.on('click', (e: L.LeafletMouseEvent) => this.setHomeLocation(e.latlng.lat, e.latlng.lng));
    this.map.on('contextmenu', (e: L.LeafletMouseEvent) => {
      this.newJob.lat = e.latlng.lat;
      this.newJob.lng = e.latlng.lng;
    });
  }

  private setHomeLocation(lat: number, lng: number) {
    if (this.homeMarker) this.map.removeLayer(this.homeMarker);
    this.homeMarker = L.marker([lat, lng], { icon: createIcon(iconUrls.home) })
      .addTo(this.map).bindPopup("<b>Ваш Дім 🏠</b>").openPopup();
    this.filterJobs();
  }

  filterJobs() {
    let jobs = this.jobService.getJobs();
    if (this.searchQuery.trim() !== '') {
      const query = this.searchQuery.toLowerCase();
      jobs = jobs.filter(j => 
        j.title.toLowerCase().includes(query) || 
        j.company.toLowerCase().includes(query) ||
        j.description.toLowerCase().includes(query)
      );
    }
    if (this.homeMarker) {
      const homeLatLng = this.homeMarker.getLatLng();
      let speedKmH = 5; 
      if (this.transportMode === 'bicycle') speedKmH = 15;
      if (this.transportMode === 'car') speedKmH = 40;
      const maxMeters = (this.maxTime / 60) * speedKmH * 1000;
      jobs = jobs.filter(j => homeLatLng.distanceTo(L.latLng(j.lat, j.lng)) <= maxMeters);
      if (this.circleLayer) this.map.removeLayer(this.circleLayer);
      let color = this.transportMode === 'car' ? 'red' : (this.transportMode === 'bicycle' ? 'orange' : 'blue');
      this.circleLayer = L.circle(homeLatLng, { radius: maxMeters, color: color, fillOpacity: 0.1 }).addTo(this.map);
    } else {
       if (this.circleLayer) this.map.removeLayer(this.circleLayer);
    }
    this.filteredJobs = jobs;
    this.renderMarkers(this.filteredJobs);
  }

  private renderMarkers(jobs: Job[]): void {
    this.markersMap.forEach(m => this.map.removeLayer(m));
    this.markersMap.clear();
    jobs.forEach(job => {
      let iconUrl = iconUrls.other;
      if (job.category === 'it') iconUrl = iconUrls.it;
      if (job.category === 'service') iconUrl = iconUrls.service;
      if (job.category === 'retail') iconUrl = iconUrls.retail;
      const marker = L.marker([job.lat, job.lng], { icon: createIcon(iconUrl) }).addTo(this.map);
      
      marker.bindPopup(`
        <div style="font-family: sans-serif; min-width: 200px;">
          <h3 style="margin: 0 0 5px; color: #2c3e50;">${job.title}</h3>
          <div style="color: #7f8c8d; font-size: 14px; margin-bottom: 5px;">${job.company}</div>
          <div style="color: #27ae60; font-weight: bold; font-size: 16px; margin-bottom: 10px;">💰 ${job.salary}</div>
          
          <div style="background: #f1f2f6; padding: 8px; border-radius: 4px; margin-bottom: 8px;">
            <strong>📞 Контакт:</strong><br>
            <a href="tel:${job.phone}" style="color: #2980b9; text-decoration: none; font-weight: bold;">
              ${job.phone}
            </a>
          </div>

          <div><strong>Опис:</strong><p style="margin: 5px 0; font-size: 13px; color: #555;">${job.description}</p></div>
        </div>
      `);
      this.markersMap.set(job.id, marker);
    });
  }

  flyToJob(job: Job) {
      this.map.flyTo([job.lat, job.lng], 15);
      const marker = this.markersMap.get(job.id);
      if (marker) marker.openPopup();
  }

  addNewJob() {
    if (this.newJob.title && this.newJob.lat && this.newJob.category) {
      this.jobService.addJob({
        id: Date.now(), title: this.newJob.title, company: this.newJob.company || '', 
        description: this.newJob.description || '', salary: this.newJob.salary || '', 
        phone: this.newJob.phone || '+380XXXXXXXXX',
        category: this.newJob.category as JobCategory, lat: this.newJob.lat!, lng: this.newJob.lng!
      });
      this.newJob = { category: 'other' };
      alert('Вакансію додано!');
      this.filterJobs();
    }
  }

  resetFilter() {
    this.searchQuery = '';
    if (this.homeMarker) this.map.removeLayer(this.homeMarker);
    this.homeMarker = null;
    this.transportMode = 'walking';
    this.maxTime = 30;
    this.filterJobs();
  }
}