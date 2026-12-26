// Main Screen Ideas:
// Two modes:
//     List:
//         line all posts in column
//         Allow search feature by: Tags, title, date, media
//     Stem and Leaf:
//         Posts alternate sides of screen and are connected by date

// Both have posts become transparent as they scroll off the screen using global positioning math
// Posts have time and tags listed under them     
// Posts are intially loaded from '<postid>.json' files where the metadata is stored and then used to create the timeline
// URL arguments can be used to point to specific post in the timeline
// Function is used to point to specific posts in timeline view
// Filter function can preserve timeline view and only include relevant posts (tags, date Range, title keyword etc)
// Next post button

const postsFolder = 'https://api.github.com/repos/danteherrera1999/Website/contents/blog/posts';
let postBox = null;
const postsReady = new Promise(r => (postsReadyResolve = r));

class Post {
    constructor(post_id, postData) {
        this.post_id = post_id;
        this.title = postData.title;
        this.date = new Date(`${postData.date}T${postData.time}`)
        this.tags = postData.tags;
        this.init_element();
    }
    init_element(){
        this.element = document.createElement('div');
        this.element.classList.add('post');
        let titleElement = document.createElement('a');
        titleElement.innerHTML = this.title;
        titleElement.href = `./post_main.html?pid=${this.post_id}`;
        this.titleElement = titleElement;
        this.element.appendChild(titleElement);
        let dateElement = document.createElement('p');
        dateElement.innerHTML = this.date.toLocaleString();
        this.element.appendChild(dateElement);
        this.element.appendChild(this.generateTagBox())
        this.container = this.generateContainer();
    }
    generateTagBox(){
        let tagBoxElement = document.createElement('div');
        tagBoxElement.classList.add('tagBox');
        this.tags.forEach((tag)=>{
            let newTagElement = document.createElement('p');
            newTagElement.classList.add('tag');
            newTagElement.innerHTML = tag;
            tagBoxElement.appendChild(newTagElement);
        })
        return tagBoxElement;
    }
    generateContainer(){
        let newContainer = document.createElement('div');
        newContainer.appendChild(this.element);
        newContainer.classList.add('postContainer');
        return newContainer;
    }
}

class PostBox{
    constructor(allPosts){
        this.posts = allPosts;
        this.element = document.getElementById('post-box');
        this.tree = this.element.querySelector('.tree');
        this.path = this.tree.querySelector('path');
        this.observer = new ResizeObserver(() => this.drawTree());
        this.observer.observe(this.element);
        this.posts.forEach(post => {
            this.element.appendChild(post.container);
            this.observer.observe(post.titleElement);
            this.observer.observe(post.container);
        });
        this.activePosts = this.posts;
        this.updateActivePosts();
    }
    updateActivePosts(){
        this.posts.forEach(post => post.container.classList.add('hidden'));
        this.activePosts.forEach((post, i) => {
            const classes = post.container.classList;
            classes.remove('hidden');
            classes.toggle('leftPost', i % 2 === 0);
            classes.toggle('rightPost', i % 2 !== 0);
        });
        this.drawTree();
    }
    drawTree(){
        // The SVG origin sits on the stem, including in the single-column layout.
        const origin = this.tree.getBoundingClientRect();
        const branches = [];
        const text = document.createRange();
        let first, last;
        for (const post of this.activePosts){
            const title = post.titleElement.getBoundingClientRect();
            const left = title.right <= origin.left;
            const near = (left ? title.right : title.left) - origin.left;
            // A wrapped link fills its column, but the text may be narrower.
            text.selectNodeContents(post.titleElement);
            const width = text.getBoundingClientRect().width;
            const far = near + (left ? -width : width);
            const y = title.bottom - origin.top;
            const rise = Math.min(74, Math.abs(near) * .85);
            const joint = y + rise;
            first ??= joint;
            last = joint;

            // Leave the stem vertically and meet the underline horizontally.
            branches.push(`M 0 ${joint} C 0 ${y + rise * .28}, ${near * .48} ${y}, ${near} ${y} H ${far}`);
        }
        if (branches.length) branches.push(`M 0 ${first} V ${last + 30}`);
        this.path.setAttribute('d', branches.join(' '));
    }
}
async function get_all_posts() {
    const allPostData = {};

    const postsResponse = await fetch(postsFolder);
    const posts = await postsResponse.json();

    await Promise.all(
        posts.map(async post => {
            const res = await fetch(`${postsFolder}/${post.name}`);
            const postData = await res.json();
            allPostData[post.name.slice(0, -5)] =
                JSON.parse(atob(postData.content));
        })
    );

    return allPostData;
}

async function init_page() {
    
    // Load Post Data
    const allPostData = await get_all_posts();
    let allPosts = Object.entries(allPostData).map((postData) => new Post(postData[0], postData[1]));

    // Sort by timestamp
    allPosts.sort((a, b) => {
        return new Date(a.date) - new Date(b.date);
    })

    // Create postBox
    postBox = new PostBox(allPosts);
    console.log(postBox)
}

init_page()
