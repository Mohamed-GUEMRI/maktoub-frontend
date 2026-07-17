import { Component, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Article } from 'src/app/models/article';
import { User } from 'src/app/models/User';
import { ArticleService } from 'src/app/services/article.service';
import { AuthService } from 'src/app/services/auth.service';
import jwt_decode from "jwt-decode";
import { NotificationService } from 'src/app/services/notification.service';
import { Notification } from 'src/app/models/Notification';
import { count, Subscription } from 'rxjs';
import { EmailService } from 'src/app/services/email.service';


@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.css']
})
export class NavBarComponent {
  showNotifications: boolean = false;
  showUserMenu: boolean = false;
  isLogged: boolean = false;
  showPopup: boolean = false;  // Show popup by default
  isSignUpMode: boolean = true;  // Toggle between SignUp and SignIn mode
  searchQuery: string = '';
  searchResults: Article[] = [];
  noResultsFound: boolean = false;
  loading: boolean = false;
  name: string = '';
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  userName = localStorage.getItem('username') || 0;
  userId =localStorage.getItem('userid') || 0;
  notifications: any[] = [];
  unreadCount = 0;
  isDropdownOpen = false;
  private subscriptions: Subscription[] = [];
  // In your component class
showMembershipPopup = false;


openMembershipPopup() {
  this.showMembershipPopup = true;
}

closeMembershipPopup() {
  this.showMembershipPopup = false;
}


  constructor(private emailService: EmailService,private notificationService: NotificationService,private articleService: ArticleService, private authService: AuthService, private router: Router, private route: ActivatedRoute) {
    this.isLogged = !!localStorage.getItem('token');
  }
  ngOnInit(): void {  // Fixed method name
    this.userName = localStorage.getItem('username') || 0;
    this.userId = localStorage.getItem('userid') || 0;
    // Subscribe to notifications
    this.subscriptions.push(
      this.notificationService.notifications$.subscribe(
        notifications => {
          this.notifications = notifications;
          console.log('Notifications:', notifications);
        }
      ),
      this.notificationService.unreadCount$.subscribe(
        count => {
          this.unreadCount = count;
          console.log('Unread count:', count);
        }
      )
    );
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  handleNotificationClick(notification: Notification) {
    // Mark as read
    this.notificationService.markAsRead(notification.id).subscribe();

    // Navigate to linked content if available
    if (notification.link) {
      this.router.navigateByUrl(notification.link);
    }

    this.isDropdownOpen = false;
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead().subscribe();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent) {
    const targetElement = event.target as HTMLElement;
    if (!targetElement.closest('.notification-dropdown')) {
      this.isDropdownOpen = false;
    }
  }

  register() {
    const user: User = {
      name: this.name,
      email: this.email,
      password: this.password
    };
  
    const content = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h1 style="color: #4CAF50;">Bienvenue à Maktoub, ${this.name} !</h1>
        <p>Nous sommes ravis de vous accueillir parmi notre communauté de passionnés d'écriture et de partage.</p>
        <p>Sur Maktoub, vous pouvez exprimer vos idées librement, découvrir des articles inspirants, et connecter avec des personnes partageant vos intérêts.</p>
        <p><strong>Commencez dès maintenant :</strong></p>
        <ul>
          <li>Explorez les articles les plus populaires</li>
          <li>Créez et publiez votre premier article</li>
          <li>Partagez vos coups de cœur avec vos amis</li>
        </ul>
        <p>Nous espérons que vous apprécierez votre expérience sur Maktoub. Si vous avez des questions ou besoin d'aide, n'hésitez pas à nous contacter à tout moment.</p>
        <p>À très bientôt sur <a href="https://maktoub.vercel.app/" style="color: #4CAF50;">Maktoub</a> !</p>
        <p style="color: #888;">L'équipe Maktoub</p>
      </div>
    `;
    this.authService.register(user).subscribe(
      (response: any) => {
        console.log('Registration successful', response);
        this.sendWelcomeEmail(user.email, content); // Encapsulated email sending
        this.successMessage = 'Registration successful';
        setTimeout(() => {
          this.isSignUpMode = false;
          this.successMessage = '';
        }, 2000);
  
        this.clearForm();
        this.errorMessage = ''; // Clear previous errors
      },
      (error) => {
        console.error('Registration failed', error);
        this.errorMessage = error.text || 'Registration failed. Please try again.';
      }
    );
  }
  
  private sendWelcomeEmail(email: string, content: string): void {
    this.emailService.sendMail(email, 'Welcome to Maktoub!', content).subscribe(
      (res: any) => console.log('Email sent successfully'),
      (err) => console.error('Failed to send email', err)
    );
  }
  

  login() {
    const user: User = {
      name: '',
      email: this.email,
      password: this.password
    };

    this.authService.login(user).subscribe(
      //async (token) => {
        (token) => {
        console.log('Login successful');
        let u:any=jwt_decode(token);
        localStorage.setItem("userid",u.userId);
        localStorage.setItem("username",u.name);
        this.userName = localStorage.getItem('username') || 0;
        localStorage.setItem('token', token);
        localStorage.setItem('isLogged','true');
        this.isLogged = true;
        this.errorMessage = '';
        this.successMessage = "LoggedIn successfully!";
        this.clearForm();
      
        // Initialize SignalR connection after successful login
        //await this.notificationService.reconnect();

        setTimeout(() => {
          this.successMessage = '';
          this.closePopup();
          this.router.navigate(["/"]); 
          
        }, 1000);
      },
      (error) => {
        console.log(error);
        console.error('Login failed', error);
        this.errorMessage = error.error || 'Login failed. Please check your credentials.';
      }
    );
  }

  private clearForm() {
    this.name = '';
    this.email = '';
    this.password = '';
  }

  
async logout() {
  // Disconnect SignalR before clearing credentials
  
  localStorage.removeItem('token');
  localStorage.setItem('isLogged','false');
  localStorage.removeItem('userid');
  localStorage.removeItem('username');
  this.isLogged = false;
  this.router.navigate(["/home"]); 
  //location.reload();
}

  openPopup(SignUpMode : boolean) {
    this.showPopup = true;
    this.isSignUpMode = SignUpMode;
  }
  // Close the popup
  closePopup() {
    this.showPopup = false;
  }
  // Toggle between SignUp and SignIn
  toggleMode() {
    this.isSignUpMode = !this.isSignUpMode;
  }
  
  toggleNotifications(event: MouseEvent) {
    event.stopPropagation(); // Prevent event from bubbling
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false;
  }
  
  toggleUserMenu(event: MouseEvent) {
    event.stopPropagation(); // Prevent event from bubbling
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
  }
  
  closeAllDropdowns() {
    this.showNotifications = false;
    this.showUserMenu = false;
  }

  // Optional: Close dropdowns when clicking anywhere in the document
  @HostListener('document:click')
  onClick() {
    this.closeAllDropdowns();
  }
  
  // Optional: Close dropdowns when pressing escape key
  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeAllDropdowns();
  }
  // Submit form logic
  onSubmit() {
    if (this.isSignUpMode) {
      this.register();
    } else {
      this.login();
    }
  }

  onSearch() {
    this.loading = true;
    this.noResultsFound = false;
    if (this.searchQuery.trim()) {
      this.articleService.searchArticles(this.searchQuery).subscribe(
        (results:any) => {
          this.searchResults = results.$values;
          console.log(results.$values);
          this.noResultsFound = results.length === 0;
          this.loading = false;
        },
        (error) => {
          console.error('Error fetching search results', error);
        }
      );
    } else {
      this.searchResults = [];
    }
  }
  goToArticle(articleId: number) {
    this.searchResults = [];
    this.router.navigate(['/articles/' + articleId]);
  }
}
