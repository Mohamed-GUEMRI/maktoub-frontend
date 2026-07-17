import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Article } from '../models/article';
import { User } from '../models/User';
const headers = new HttpHeaders({
  'ngrok-skip-browser-warning': 'true',
});
@Injectable({
  providedIn: 'root'
})
export class ArticleService {

  private configUrl = 'assets/config.json'; 
  private apiUrl: string ="https://0c7d-196-203-209-2.ngrok-free.app/api/v1/Article"; // L'URL de l'API

  constructor(private http: HttpClient) {
     this.loadConfig();
  }
  loadConfig() {
    this.http.get<any>(this.configUrl).subscribe(config => {
      //this.apiUrl = `${config.apiUrl}/Article`;
      console.log(this.apiUrl)
    });
  }

  // Method to fetch all articles
  getAllArticles(): Observable<any[]> {
   
    return this.http.get<any[]>(`${this.apiUrl}`,{headers});
  }

  // Method to fetch a single article by ID
  getArticleById(id: number): Observable<Article> {
    
    return this.http.get<Article>(`${this.apiUrl}/${id}`,{headers});
  }

  getAuthorById(id: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/author/${id}`,{headers});
  }

  getAuthor(id: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/author?authorId=${id}`,{headers});
  }

  addArticle(articleRequest : any): Observable<any> {
    return this.http.post(this.apiUrl, articleRequest);
  }

  likeArticle(id: any, userId:any): Observable<any> {
    return this.http.post<number>(`${this.apiUrl}/${id}/like?userId=`+userId, {});
}

isArticleLiked(id: any, userId:any): Observable<any> {
  return this.http.post<number>(`${this.apiUrl}/${id}/isLiked?userId=`+userId, {});
}

viewArticle(id: any, userId:any): Observable<number> {
    return this.http.post<number>(`${this.apiUrl}/${id}/view?userId=`+userId, {});
}

searchArticles(query: string): Observable<Article[]> {
  return this.http.get<Article[]>(`${this.apiUrl}/search?query=${query}`,{headers});
}

getArticlesByCategory(categoryId: number): Observable<Article[]> {
  return this.http.get<Article[]>(`${this.apiUrl}/category/${categoryId}`,{headers});
}

getArticleCategories(articleId: number): Observable<any> {
  return this.http.get<any>(`${this.apiUrl}/articleCategory?articleId=${articleId}`,{headers});
}
}
