import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type JobCategory = 'it' | 'service' | 'retail' | 'other';

export interface Job {
  id: number;
  title: string;
  company: string;
  description: string;
  salary: string;
  phone: string;
  category: JobCategory;
  lat: number;
  lng: number;
}

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private initialJobs: Job[] = [
    {
      id: 1,
      title: 'Middle React Developer',
      company: 'SoftServe',
      description: 'Робота в сучасному офісі, медичне страхування.',
      salary: '$2200',
      phone: '+380XXXXXXXXX',
      category: 'it',
      lat: 48.9226, lng: 24.7111
    },
    {
      id: 2,
      title: 'Project Manager',
      company: 'Promprylad.Renovation',
      description: 'Управління проектами розвитку міста.',
      salary: '$1500',
      phone: '+380XXXXXXXXX',
      category: 'it',
      lat: 48.9160, lng: 24.7050
    },
    {
      id: 3,
      title: 'Касир торговельного залу',
      company: 'АТБ-Маркет',
      description: 'Вул. Вовчинецька. Гнучкий графік, навчання.',
      salary: '11 500 грн',
      phone: '+380XXXXXXXXX',
      category: 'retail',
      lat: 48.9380, lng: 24.7400
    },
    {
      id: 4,
      title: 'Консультант Сад-Город',
      company: 'Епіцентр К',
      description: 'Офіційне працевлаштування, розвозка.',
      salary: '14 000 грн',
      phone: '+380XXXXXXXXX',
      category: 'retail',
      lat: 48.9450, lng: 24.7550
    },
    {
      id: 5,
      title: 'Продавець-бариста',
      company: 'Spar',
      description: 'Робота в міні-маркеті, Пасічна.',
      salary: '10 000 грн',
      phone: '+380XXXXXXXXX',
      category: 'retail',
      lat: 48.9280, lng: 24.6850
    },
    {
      id: 6,
      title: 'Комірник',
      company: 'Нова Пошта',
      description: 'Сортування посилок, нічні зміни.',
      salary: '16 000 грн',
      phone: '+380XXXXXXXXX',
      category: 'service',
      lat: 48.9050, lng: 24.7500
    },
    {
      id: 7,
      title: 'Офіціант',
      company: 'Urban Space 100',
      description: 'Досвід вітається, знання англійської.',
      salary: '12 000 + чайові',
      phone: '+380XXXXXXXXX',
      category: 'service',
      lat: 48.9210, lng: 24.7120
    },
    {
      id: 8,
      title: 'Інструктор',
      company: 'Sport Life',
      description: 'Чергування в залі, проведення тренувань.',
      salary: '15 000 грн',
      phone: '+380XXXXXXXXX',
      category: 'service',
      lat: 48.9100, lng: 24.7200
    }
  ];

  private jobsSubject = new BehaviorSubject<Job[]>(this.initialJobs);
  jobs$ = this.jobsSubject.asObservable();

  getJobs() { return this.jobsSubject.getValue(); }

  addJob(newJob: Job) {
    const currentJobs = this.getJobs();
    this.jobsSubject.next([...currentJobs, newJob]);
  }
}