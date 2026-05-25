document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        // Toggle icon between bars and times
        const icon = mobileMenuBtn.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Close mobile menu when a link is clicked
    const links = navLinks.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuBtn.querySelector('i').classList.remove('fa-times');
            mobileMenuBtn.querySelector('i').classList.add('fa-bars');
        });
    });

    // 2. Sticky Navbar
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 3. Scroll Animations (Intersection Observer)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once animated
                // observer.unobserve(entry.target); 

                // Trigger counters if this is the stats section
                if (entry.target.classList.contains('stats-bar')) {
                    startCounters();
                    observer.unobserve(entry.target); // Only count once
                }
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in-up, .slide-in-left, .slide-in-right, .stats-bar');
    animatedElements.forEach(el => observer.observe(el));

    // 4. Animated Counters
    let countersStarted = false;
    const counters = document.querySelectorAll('.counter');

    function startCounters() {
        if (countersStarted) return;
        countersStarted = true;

        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const duration = 2000; // 2 seconds
            const increment = target / (duration / 16); // 60fps

            let current = 0;
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    counter.innerText = Math.ceil(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.innerText = target;
                }
            };
            updateCounter();
        });
    }

    // 5. Testimonial Slider
    const slider = document.getElementById('testimonial-slider');
    if (slider) {
        const prevBtn = document.getElementById('prev-slide');
        const nextBtn = document.getElementById('next-slide');

        let currentSlide = 0;
        const slides = document.querySelectorAll('.testimonial-card');
        const totalSlides = slides.length;

        function updateSlider() {
            slider.style.transform = `translateX(-${currentSlide * 100}%)`;
        }

        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % totalSlides;
            updateSlider();
        });

        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
            updateSlider();
        });

        // Auto-slide every 5 seconds
        setInterval(() => {
            currentSlide = (currentSlide + 1) % totalSlides;
            updateSlider();
        }, 5000);
    }

    // 6. Form Submission & Google Sheets Integration
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwkKxzEnloDofDDXwv5PPj7YICO-GZOzePikprhDElOUEHF6T4E2TgXfo3Fg8LcwNuqgw/exec';
    const inquiryForm = document.getElementById('inquiry-form');

    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = inquiryForm.querySelector('button[type="submit"]');
            const originalText = btn.innerText;

            // Honeypot spam protection check
            const honeypot = inquiryForm.querySelector('input[name="_honeypot"]');
            if (honeypot && honeypot.value) {
                console.warn("Spam bot detected!");
                // Silently pretend success to trick the bot without saving anything
                btn.innerText = 'Success! We will contact you soon.';
                inquiryForm.reset();
                return;
            }

            btn.innerText = 'Sending...';
            btn.disabled = true;

            // Fallback simulation if URL is not configured yet
            if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_SCRIPT_WEB_APP_URL') {
                console.log("Form URL not configured. Simulating successful sheet insert...");
                setTimeout(() => {
                    btn.innerText = 'Success! We will contact you soon.';
                    btn.classList.remove('btn-primary');
                    btn.classList.add('btn-whatsapp'); // turn green
                    inquiryForm.reset();

                    setTimeout(() => {
                        btn.innerText = originalText;
                        btn.classList.add('btn-primary');
                        btn.classList.remove('btn-whatsapp');
                        btn.disabled = false;
                    }, 3000);
                }, 1500);
                return;
            }

            // Real Google Sheet API POST request
            fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                body: new FormData(inquiryForm)
            })
                .then(response => response.json())
                .then(data => {
                    if (data.result === 'success') {
                        btn.innerText = 'Success! We will contact you soon.';
                        btn.classList.remove('btn-primary');
                        btn.classList.add('btn-whatsapp'); // turn green
                        inquiryForm.reset();
                    } else {
                        throw new Error(data.error || 'Server returned an error');
                    }
                })
                .catch(error => {
                    console.error("Error submitting lead to Google Sheets:", error);
                    btn.innerText = 'Error! Please try again.';
                    btn.style.backgroundColor = '#dc3545'; // turn red

                    setTimeout(() => {
                        btn.style.backgroundColor = '';
                    }, 3000);
                })
                .finally(() => {
                    setTimeout(() => {
                        btn.innerText = originalText;
                        btn.classList.add('btn-primary');
                        btn.classList.remove('btn-whatsapp');
                        btn.disabled = false;
                    }, 3000);
                });
        });
    }

    // 7. Headless WordPress REST API Decoupled Configuration
    const WP_API = 'https://test.beetees.co.in/wp-json/wp/v2';

    // Local Blog Data (Fallback in case WP API is offline)
    const BLOG_POSTS = [
        {
            _id: 'cracking-ca-exams-strategic-study-plan',
            slug: 'cracking-ca-exams-strategic-study-plan',
            title: 'Cracking the CA Exams: A Strategic 6-Month Study Plan',
            excerpt: 'Passing the Chartered Accountancy exams requires more than just hard work—it demands a smart, structured strategy. Here is our step-by-step roadmap to guide you.',
            category: 'CA',
            publishedAt: '2026-05-15T09:00:00.000Z',
            imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=800&auto=format&fit=crop',
            body: `
                <p>Passing the Chartered Accountancy (CA) exams is one of the most respected milestones in a commerce professional's journey. However, the path requires meticulous planning and a resilient approach. In this comprehensive guide, we map out a proven 6-month study plan that can turn your aspirations into reality.</p>
                <h2>1. Divide and Conquer: Month 1 & 2</h2>
                <p>The first step is syllabus completion and conceptual clarity. Do not rush into rote memorization. CAs are valued for their analytical skills, which start with understanding the core logic behind accounting standards, tax laws, and audit requirements. Spend at least 4 hours daily on technical subjects like Advanced Accounting and Direct Taxes.</p>
                <h2>2. Solve and Apply: Month 3 & 4</h2>
                <p>Practice is the key to success. Start solving revision test papers (RTPs), mock test papers (MTPs), and past exam papers. Attempting these under strict time constraints will significantly improve your speed and exam confidence. Make it a habit to practice writing answers rather than just reading them.</p>
                <h2>3. Review and Refine: Month 5 & 6</h2>
                <p>Focus entirely on multiple rounds of revision. Keep a separate notebook for quick formulas, critical tax sections, and tricky accounting adjustments. During the last 30 days, take full-length mock exams to assess your preparation level and refine your time management strategy.</p>
                <ul>
                    <li><strong>Study Hours:</strong> Maintain a consistent 8-10 hours of quality study daily.</li>
                    <li><strong>Mock Tests:</strong> Attempt at least 2 full-syllabus tests for each subject.</li>
                    <li><strong>Health:</strong> Prioritize sound sleep and brief breaks to prevent burnout.</li>
                </ul>
                <p>At BeeTees Academy, our experienced faculty—comprising qualified CAs—provides personalized mentorship to help you navigate this rigorous journey. Stay focused, stay disciplined, and the prefix "CA" will be yours!</p>
            `
        },
        {
            _id: 'why-acca-global-finance-career',
            slug: 'why-acca-global-finance-career',
            title: 'Why ACCA is the Ultimate Passport to a Global Finance Career',
            excerpt: 'Interested in working abroad or with top multinational corporations? Discover how the ACCA qualification can open doors to exciting career paths globally.',
            category: 'ACCA',
            publishedAt: '2026-05-10T10:30:00.000Z',
            imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop',
            body: `
                <p>In today's globalized economy, the field of finance knows no boundaries. For commerce students aiming for an international career, the Association of Chartered Certified Accountants (ACCA) qualification is the ultimate credential. Recognized in over 180 countries, ACCA prepares you to excel in diverse financial environments worldwide.</p>
                <h2>What is ACCA and Why is it Globally Respected?</h2>
                <p>ACCA is a leading international accountancy body based in the UK. The curriculum is designed to align with International Financial Reporting Standards (IFRS), which are used by multinational corporations and financial institutions globally. This makes ACCA graduates highly sought-after candidates for roles in investment banking, financial consulting, audit, and tax advisories across Europe, the Middle East, Singapore, and beyond.</p>
                <h2>Key Benefits of the ACCA Qualification:</h2>
                <ul>
                    <li><strong>Global Flexibility:</strong> Work in virtually any country without needing local certification conversions.</li>
                    <li><strong>Comprehensive Curriculum:</strong> Gain expertise in strategic business reporting, audit, performance management, and financial management.</li>
                    <li><strong>Flexible Exams:</strong> Exams are held four times a year, allowing students to study and progress at their own pace.</li>
                </ul>
                <blockquote>ACCA opens doors to global financial hubs like London, Dubai, and Singapore. It is truly a passport to a limitless career.</blockquote>
                <h2>How BeeTees Academy Supports Your ACCA Journey</h2>
                <p>As an authorized training institute, BeeTees Academy provides exhaustive preparation for ACCA. With high-quality study materials, continuous mock examinations, and hands-on guidance from ACCA affiliates, we ensure you clear your exams on the very first attempt. Our strong industry ties also assist you in securing lucrative placements immediately after graduation.</p>
            `
        },
        {
            _id: 'mastering-sap-fico-high-paying-jobs',
            slug: 'mastering-sap-fico-high-paying-jobs',
            title: 'Mastering SAP FICO: The Secret to High-Paying Corporate Jobs',
            excerpt: 'The demand for certified SAP FICO professionals is skyrocketing in India and abroad. Learn what SAP FICO is and how it boosts your employability.',
            category: 'Software & Tools',
            publishedAt: '2026-05-02T14:15:00.000Z',
            imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=800&auto=format&fit=crop',
            body: `
                <p>With businesses migrating rapidly to digital platforms, enterprise resource planning (ERP) systems have become the backbone of modern corporate operations. Among these, SAP is the undisputed market leader, and its Financial Accounting and Controlling (FICO) module is crucial for any large-scale business. Mastering SAP FICO is a powerful differentiator that can propel your finance career into high-paying corporate roles.</p>
                <h2>The Significance of SAP FICO in Modern Business</h2>
                <p>SAP FICO helps organizations manage all their financial data, generate accurate financial statements, and conduct robust cost-benefit analyses. From managing general ledger accounts to tracking accounts payable and receivable, SAP FICO enables real-time financial tracking and decision-making for executive leadership.</p>
                <h2>Why Certified SAP FICO Professionals are in High Demand:</h2>
                <ul>
                    <li><strong>Widespread Adoption:</strong> Over 90% of Fortune 500 companies run on SAP.</li>
                    <li><strong>Lucrative Packages:</strong> Certified FICO consultants enjoy significantly higher starting salaries compared to general accountants.</li>
                    <li><strong>Career Versatility:</strong> Opportunities span across consulting firms, IT companies, manufacturing giants, and banking institutions.</li>
                </ul>
                <blockquote>SAP FICO bridges the gap between traditional finance and modern enterprise technology.</blockquote>
                <p>At BeeTees Academy, our practical training lab provides hands-on exposure to real SAP instances. Under the guidance of certified consultants, you will configure real-world scenarios and master financial accounting, asset management, and cost center accounting, ensuring you are corporate-ready from day one.</p>
            `
        },
        {
            _id: 'golden-rules-accounting-basics',
            slug: 'golden-rules-accounting-basics',
            title: 'The Golden Rules of Accounting: Back to Basics for CMA Aspirants',
            excerpt: "Whether you are preparing for CMA India or CMA USA, mastering foundational accounting principles is crucial. Let's revisit the core concepts.",
            category: 'CMA India',
            publishedAt: '2026-04-25T08:45:00.000Z',
            imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=800&auto=format&fit=crop',
            body: `
                <p>In the fast-evolving world of management accounting, it's easy to get lost in complex financial calculations, risk management frameworks, and strategic planning. However, the strongest foundations are built on simple truths. For CMA (Certified Management Accountant) aspirants, a perfect command of the golden rules of accounting is non-negotiable.</p>
                <h2>Revisiting the Core Pillars of Financial Transactions</h2>
                <p>Every transaction in double-entry bookkeeping is governed by three classifications of accounts: Personal Accounts, Real Accounts, and Nominal Accounts. Let's revisit the golden rules associated with each:</p>
                <ol>
                    <li><strong>Personal Accounts:</strong> Debit the receiver, Credit the giver. (Deals with individuals, businesses, and representative bodies).</li>
                    <li><strong>Real Accounts:</strong> Debit what comes in, Credit what goes out. (Deals with tangible and intangible assets like cash, machinery, or goodwill).</li>
                    <li><strong>Nominal Accounts:</strong> Debit all expenses and losses, Credit all incomes and gains. (Deals with revenues, salaries, rent, and utility costs).</li>
                </ol>
                <blockquote>"Simplicity is the ultimate sophistication." In accounting, mastering the basic golden rules prevents errors in the most complex corporate audits.</blockquote>
                <h2>Why Foundation Matters for CMA Success</h2>
                <p>Both CMA India and CMA USA emphasize strategic cost management and corporate finance. If your entry-level ledger postings and adjustments are incorrect, your analytical reporting will be flawed. Ensuring conceptual perfection at the grass-roots level guarantees that your strategic decisions as a management accountant are highly reliable.</p>
                <p>Our curriculum at BeeTees Academy places tremendous emphasis on basics. Through extensive drill sessions and interactive learning, we make sure that our CMA candidates have these core fundamentals absolute second-nature.</p>
            `
        }
    ];

    // Adapter for WordPress REST API objects and legacy fallbacks
    function renderBlogs(blogs, containerId) {
        const grid = document.getElementById(containerId);
        if (!grid) return;

        grid.innerHTML = '';

        blogs.forEach((blog) => {
            const card = document.createElement('div');
            card.className = 'blog-card';

            const isWP = blog.title && typeof blog.title === 'object' && blog.title.rendered;
            const title = isWP ? blog.title.rendered : blog.title;
            const excerpt = isWP ? (blog.excerpt?.rendered?.replace(/(<([^>]+)>)/gi, "").substring(0, 140) + '...' || '') : blog.excerpt;
            const category = isWP ? (blog.acf?.category || 'General') : blog.category;
            const dateStr = isWP ? blog.date : blog.publishedAt;
            const imgUrl = isWP ? (blog._embedded?.['wp:featuredmedia']?.[0]?.source_url || 'assets/images/placeholder.png') : blog.imageUrl;
            const slug = isWP ? blog.slug : (blog.slug || blog._id);

            card.innerHTML = `
                <img src="${imgUrl}" alt="${title}" class="blog-card-img" loading="lazy">
                <div class="blog-card-content">
                    <div class="blog-card-tag">${category || 'Uncategorized'}</div>
                    <h3 class="blog-card-title">${title}</h3>
                    <p class="blog-card-excerpt">${excerpt || ''}</p>
                    <div class="blog-card-footer">
                        <span class="blog-card-date">${new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        <a href="blog-detail.html?slug=${slug}" class="blog-read-more">Read More <i class="fas fa-arrow-right"></i></a>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });

        if (blogs.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 2rem;">No posts published yet. Check back soon!</div>';
        }
    }

    // Dynamic Blog Loader
    async function loadBlogData() {
        const blogPreviewGrid = document.getElementById('blog-preview-grid');
        const mainBlogGrid = document.getElementById('main-blog-grid');
        const detailContainer = document.getElementById('blog-detail-content');

        // Check if page represents a single blog detail
        const urlParams = new URLSearchParams(window.location.search);
        const postSlug = urlParams.get('slug');

        let posts = [];

        try {
            const response = await fetch(`${WP_API}/posts?_embed&per_page=12`);
            if (!response.ok) throw new Error('API failed');
            posts = await response.json();
        } catch (error) {
            console.warn("WordPress blogs query failed, falling back to static BLOG_POSTS:", error);
            posts = BLOG_POSTS;
        }

        if (detailContainer && postSlug) {
            let post = posts.find(p => p.slug === postSlug || p.id == postSlug || p._id === postSlug);

            // If not loaded in listing, query WP single endpoint specifically
            if (!post && !isNaN(postSlug)) {
                try {
                    const res = await fetch(`${WP_API}/posts/${postSlug}?_embed`);
                    if (res.ok) post = await res.json();
                } catch (e) {}
            } else if (!post) {
                try {
                    const res = await fetch(`${WP_API}/posts?slug=${postSlug}&_embed`);
                    if (res.ok) {
                        const resArr = await res.json();
                        if (resArr.length > 0) post = resArr[0];
                    }
                } catch (e) {}
            }

            if (post) {
                const isWP = post.title && typeof post.title === 'object' && post.title.rendered;
                const title = isWP ? post.title.rendered : post.title;
                const content = isWP ? post.content.rendered : post.body;
                const category = isWP ? (post.acf?.category || 'General') : post.category;
                const dateStr = isWP ? post.date : post.publishedAt;
                const imgUrl = isWP ? (post._embedded?.['wp:featuredmedia']?.[0]?.source_url || 'assets/images/placeholder.png') : post.imageUrl;
                const formattedDate = new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

                detailContainer.innerHTML = `
                    <div class="blog-detail-header">
                        <span class="blog-category">${category || 'Uncategorized'}</span>
                        <h1>${title}</h1>
                        <div class="blog-meta">
                            <span><i class="far fa-calendar-alt"></i> ${formattedDate}</span>
                        </div>
                    </div>
                    <img src="${imgUrl}" alt="${title}" class="blog-detail-img">
                    <div class="blog-detail-body">
                        ${content}
                    </div>
                `;
            } else {
                detailContainer.innerHTML = '<div style="text-align: center; padding: 4rem;"><h2>Post not found</h2><a href="blog.html" class="btn btn-primary mt-3">Back to Blog</a></div>';
            }
        } else {
            if (blogPreviewGrid) {
                renderBlogs(posts.slice(0, 3), 'blog-preview-grid');
            }
            if (mainBlogGrid) {
                renderBlogs(posts, 'main-blog-grid');
            }
        }
    }

    // --- 8. Placements Section dynamic loader & slider integration ---
    async function loadPlacements() {
        const placementSlider = document.getElementById('placement-slider');
        if (!placementSlider) return;

        try {
            const response = await fetch(`${WP_API}/placement?_embed&per_page=12`);
            if (!response.ok) throw new Error('Failed to fetch placements');
            
            const placements = await response.json();

            if (placements.length > 0) {
                placementSlider.innerHTML = placements.map(item => {
                    const studentName = item.acf?.student_name || item.title.rendered;
                    const course = item.acf?.placed_course || 'Commerce Professional';
                    const company = item.acf?.company_name || 'EY / KPMG';
                    const role = item.acf?.placed_role || 'Associate';
                    const photoUrl = item._embedded?.['wp:featuredmedia']?.[0]?.source_url || 'assets/images/placeholder.png';

                    return `
                        <div class="placement-card">
                           <div class="placement-img-wrapper">
                               <img src="${photoUrl}" alt="${studentName}" class="placement-img" loading="lazy">
                           </div>
                           <h3>${studentName}</h3>
                           <div class="placed-course">${course}</div>
                           <div class="placed-badge">${company}</div>
                           <div class="placed-role">${role}</div>
                        </div>
                    `;
                }).join('');
            }
        } catch (error) {
            console.warn("Placements API load failed, relying on default DOM items:", error);
        } finally {
            initPlacementsSlider();
        }
    }

    function initPlacementsSlider() {
        const placementSlider = document.getElementById('placement-slider');
        const prevBtn = document.getElementById('prev-placement');
        const nextBtn = document.getElementById('next-placement');
        if (!placementSlider || !prevBtn || !nextBtn) return;

        const cards = placementSlider.querySelectorAll('.placement-card');
        const totalCards = cards.length;
        if (totalCards === 0) return;

        let currentIndex = 0;

        function getVisibleCardsCount() {
            if (window.innerWidth <= 768) return 1;
            if (window.innerWidth <= 1024) return 2;
            return 3;
        }

        function updatePlacementSlider() {
            const visibleCards = getVisibleCardsCount();
            const maxIndex = Math.max(0, totalCards - visibleCards);
            if (currentIndex > maxIndex) {
                currentIndex = maxIndex;
            }

            const firstCard = cards[0];
            if (!firstCard) return;
            const cardWidth = firstCard.getBoundingClientRect().width;
            const gap = parseFloat(getComputedStyle(placementSlider).gap) || 32;
            const scrollDistance = currentIndex * (cardWidth + gap);
            placementSlider.style.transform = `translateX(-${scrollDistance}px)`;
        }

        nextBtn.addEventListener('click', () => {
            const visibleCards = getVisibleCardsCount();
            const maxIndex = Math.max(0, totalCards - visibleCards);
            if (currentIndex < maxIndex) {
                currentIndex++;
            } else {
                currentIndex = 0;
            }
            updatePlacementSlider();
        });

        prevBtn.addEventListener('click', () => {
            const visibleCards = getVisibleCardsCount();
            const maxIndex = Math.max(0, totalCards - visibleCards);
            if (currentIndex > 0) {
                currentIndex--;
            } else {
                currentIndex = maxIndex;
            }
            updatePlacementSlider();
        });

        window.addEventListener('resize', updatePlacementSlider);

        // Autoplay carousel transition loop
        let autoplayTimer = setInterval(() => {
            const visibleCards = getVisibleCardsCount();
            const maxIndex = Math.max(0, totalCards - visibleCards);
            if (currentIndex < maxIndex) {
                currentIndex++;
            } else {
                currentIndex = 0;
            }
            updatePlacementSlider();
        }, 4000);

        const resetAutoplay = () => {
            clearInterval(autoplayTimer);
            autoplayTimer = setInterval(() => {
                const visibleCards = getVisibleCardsCount();
                const maxIndex = Math.max(0, totalCards - visibleCards);
                if (currentIndex < maxIndex) {
                    currentIndex++;
                } else {
                    currentIndex = 0;
                }
                updatePlacementSlider();
            }, 4000);
        };

        nextBtn.addEventListener('click', resetAutoplay);
        prevBtn.addEventListener('click', resetAutoplay);
    }

    // --- 9. YouTube Video dynamic loader & click integration ---
    async function loadYouTubeVideos() {
        const videoGrid = document.querySelector('.video-gallery .video-grid');
        if (!videoGrid) return;

        try {
            const response = await fetch(`${WP_API}/youtube_video?per_page=6`);
            if (!response.ok) throw new Error('Failed to fetch videos');
            const videos = await response.json();

            if (videos.length > 0) {
                videoGrid.innerHTML = videos.map(vid => {
                    const videoId = vid.acf?.video_id;
                    const title = vid.acf?.video_title || vid.title.rendered;
                    const thumbUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

                    return `
                        <div class="video-card" data-video-id="${videoId}">
                            <img src="${thumbUrl}" alt="${title}" class="video-thumb" loading="lazy">
                            <div class="video-play-overlay">
                                <div class="play-btn">
                                    <i class="fas fa-play"></i>
                                </div>
                                <span class="video-title">${title}</span>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        } catch (error) {
            console.warn("YouTube videos API load failed, relying on HTML placeholders:", error);
        } finally {
            bindVideoEvents();
        }
    }

    function bindVideoEvents() {
        const videoCards = document.querySelectorAll('.video-card');
        videoCards.forEach(card => {
            card.addEventListener('click', () => {
                const videoId = card.getAttribute('data-video-id');
                if (videoId && !card.querySelector('iframe')) {
                    const iframe = document.createElement('iframe');
                    iframe.setAttribute('src', `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`);
                    iframe.setAttribute('title', 'YouTube video player');
                    iframe.setAttribute('frameborder', '0');
                    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
                    iframe.setAttribute('allowfullscreen', 'true');

                    card.appendChild(iframe);
                }
            });
        });
    }

    // --- 10. Photo Gallery / Life @ BeeTees Dynamic Masonry Loader ---
    async function loadPhotoGallery() {
        const masonryGrid = document.querySelector('.photo-gallery .masonry-grid');
        if (!masonryGrid) return;

        try {
            const response = await fetch(`${WP_API}/gallery_item?_embed&per_page=12`);
            if (!response.ok) throw new Error('Failed to fetch gallery');
            const items = await response.json();

            if (items.length > 0) {
                masonryGrid.innerHTML = items.map((item) => {
                    const photoUrl = item._embedded?.['wp:featuredmedia']?.[0]?.source_url || 'assets/images/placeholder.png';
                    const caption = item.acf?.caption || item.title.rendered || 'Life @ BeeTees Classroom Celebrations';
                    const likes = 75 + Math.floor(Math.random() * 150);
                    const comments = 5 + Math.floor(Math.random() * 25);

                    return `
                        <div class="masonry-item">
                            <img src="${photoUrl}" alt="Life @ BeeTees" class="gallery-img" loading="lazy">
                            <div class="gallery-hover-overlay">
                                <div class="gallery-hover-content">
                                    <i class="fab fa-instagram instagram-icon"></i>
                                    <div class="gallery-metrics">
                                        <span><i class="fas fa-heart"></i> ${likes}</span>
                                        <span><i class="fas fa-comment"></i> ${comments}</span>
                                    </div>
                                    <p class="gallery-caption">${caption}</p>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        } catch (error) {
            console.warn("Photo Gallery API load failed, relying on HTML placeholders:", error);
        }
    }

    // Initialize all dynamic REST resources
    loadBlogData();
    loadPlacements();
    loadYouTubeVideos();
    loadPhotoGallery();
});
