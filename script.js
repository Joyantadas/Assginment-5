const API = "https://phi-lab-server.vercel.app/api/v1/lab/issues"
let allIssues = []

function login() {
    let u = document.getElementById("username").value
    let p = document.getElementById("password").value
    if (u === "admin" && p === "admin123") {
        document.getElementById("loginPage").style.display = "none"
        document.getElementById("mainPage").style.display = "block"
        setActiveTab("All")
        loadAll()
    } else { alert("Wrong credential") }
}

function setActiveTab(tab) {
    document.getElementById("tabAll").classList.remove("active")
    document.getElementById("tabOpen").classList.remove("active")
    document.getElementById("tabClosed").classList.remove("active")
    if (tab === "All") document.getElementById("tabAll").classList.add("active")
    if (tab === "Open") document.getElementById("tabOpen").classList.add("active")
    if (tab === "Closed") document.getElementById("tabClosed").classList.add("active")
}

async function loadAll() {
    setActiveTab("All"); showSpinner();
    let res = await fetch(API)
    let data = await res.json()
    allIssues = data.data
    displayIssues(allIssues)
    hideSpinner()
}

function loadOpen() { setActiveTab("Open"); displayIssues(allIssues.filter(i => i.status === "open")) }
function loadClosed() { setActiveTab("Closed"); displayIssues(allIssues.filter(i => i.status === "closed")) }

function displayIssues(list) {
    document.getElementById("issueCount").innerText = list.length + " Issues"
    let container = document.getElementById("issuesContainer")
    container.innerHTML = ""
    list.forEach(issue => {
        let div = document.createElement("div")
        div.className = "card " + issue.status

        let priorityClass = issue.priority.toLowerCase()
        if (priorityClass !== "high" && priorityClass !== "medium") priorityClass = "low"

        div.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between">
                <img src="assets/${issue.status === "open" ? "Open-Status.png" : "Closed-Status.png"}" width="16">
                <span class="priority ${priorityClass}">${issue.priority}</span>
            </div>
            <h4>${issue.title}</h4>
            <p>${issue.description.substring(0, 70)}...</p>
            <div class="issue-labels">
                <span class="label" style="background:red;color:white">BUG</span>
                <span class="label" style="background:blue;color:white">HELP WANTED</span>
            </div>
            <div class="issue-date">#${issue.id} by ${issue.author} ${new Date(issue.createdAt).toLocaleDateString()}</div>
        `
        div.onclick = () => openModal(issue.id)
        container.appendChild(div)
    })
}

async function openModal(id) {
    let res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`)
    let data = await res.json()
    let issue = data.data
    document.getElementById("modal").style.display = "block"
    document.getElementById("mTitle").innerText = issue.title
    document.getElementById("mDesc").innerText = issue.description
    document.getElementById("mAuthor").innerText = issue.author
    document.getElementById("mAssignee").innerText = issue.assignee || "N/A"
    document.getElementById("mPriority").innerText = issue.priority
    document.getElementById("mDate").innerText = new Date(issue.createdAt).toLocaleDateString()
}

function closeModal() { document.getElementById("modal").style.display = "none" }

function searchIssues() {
    let text = document.getElementById("searchInput").value
    fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${text}`)
        .then(res => res.json())
        .then(data => displayIssues(data.data))
}

function showSpinner() { document.getElementById("spinner").style.display = "block" }
function hideSpinner() { document.getElementById("spinner").style.display = "none" }
