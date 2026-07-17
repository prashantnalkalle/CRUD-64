const cl = console.log;
const cardcontainer = document.getElementById('cardcontainer')
const inputform = document.getElementById('inputform')
const name = document.getElementById('name')
const email = document.getElementById('email')
const body = document.getElementById('body')
const postId = document.getElementById('postId')
const addComment = document.getElementById('addComment')
const updateComment = document.getElementById('updateComment')
const spinner = document.getElementById('spinner')

let commentArr =[]

let Base_url =`https://crud-b-21-default-rtdb.asia-southeast1.firebasedatabase.app`

function snackbar(msg,icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function getconfirmation(msg){
    return Swal.fire({
  title: msg,
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
})
}

function tooltip(){
    $(function () {
        $('[data-toggle="tooltip"]').tooltip()
    })
}

function makeApicall(url,method,body=null){
    spinner.classList.remove('d-none')
    return fetch(url,{
        method : method,
        body : body ? JSON.stringify(body) : null,
        headers :{
            "Content-Type" : "application/json",
            Auth : "Token"
        }
    })
    .then(res =>{
        if(!res.ok){
            throw new Error('Something Went Wrong')
        }
        return res.json()
    })
}


async function getComments (){
    try{
        let GetURL =`${Base_url}/comments.json`

        let data = await makeApicall(GetURL,'GET',null)

        for (const key in data) {
           commentArr.unshift({...data[key],id:key})
        }
        createCards(commentArr)

    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

getComments()
function createCards (arr){
    let result = ''
    arr.forEach(ele =>{
        result +=`<div class="col-md-4 my-4" id=${ele.id}>
					 <div class="card h-100">
                            <div class="card-body">
                                <h4  data-toggle="tooltip" data-placement="top" title="${ele.name}">Name : ${ele.name}</h4>
                                <strong>PostId : ${ele.postId}</strong>
                                <h6 class="mt-3">Email : ${ele.email}</h6>
                                <p class="mt-3">Comment : ${ele.body}</p>
                            </div>
                            <div class="card-footer d-flex justify-content-between">
                                <button class="btn btn-primary btn-sm"
                                    onclick="onedit(this)">
                                    Edit
                                </button>
                                <button class="btn btn-danger btn-sm"
                                    onclick="onremove(this)">
                                    Remove
                                </button>
                            </div>
                        </div>
				    </div>`
    })


    cardcontainer.innerHTML =result
    tooltip()
}

async function onsubmit(ele){
    try{
        ele.preventDefault()

        let newobj = {
            name : name.value,
            email : email.value,
            body : body.value,
            postId : postId.value
        }

        let postUrl = `${Base_url}/comments.json`

        let data = await makeApicall(postUrl,'POST',newobj)
        newobj.id = data.name
        createSingleCard(newobj)
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}


function createSingleCard(res){
    let div = document.createElement('div')
    div.className = 'col-md-4 my-4'
    div.id = res.id


    div.innerHTML = ` <div class="card h-100">
                            <div class="card-body">
                                <h4 data-toggle="tooltip" data-placement="top" title="${res.name}">Name : ${res.name}</h4>
                                <strong>PostId : ${res.postId}</strong>
                                <h6 class="mt-3">Email : ${res.email}</h6>
                                <p class="mt-3">Comment : ${res.body}</p>
                            </div>
                            <div class="card-footer d-flex justify-content-between">
                                <button class="btn btn-primary btn-sm"
                                    onclick="onedit(this)">
                                    Edit
                                </button>
                                <button class="btn btn-danger btn-sm"
                                    onclick="onremove(this)">
                                    Remove
                                </button>
                            </div>
                        </div>`


    cardcontainer.prepend(div)
    tooltip()
    inputform.reset()
    snackbar(`The New Post id ${res.id} is added successfull!!`,'success')
}


async function onedit(ele){
    try{
        let editId = ele.closest('.col-md-4').id
        localStorage.setItem('EditId',editId)
        let Get_url = `${Base_url}/comments/${editId}.json`

        let data = await makeApicall(Get_url,'GET',null)
        fetchdata(data)
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

function fetchdata(res){
    name.value = res.name
    email.value = res.email
    body.value =res.body
    postId.value = res.postId

    addComment.classList.add('d-none')
    updateComment.classList.remove('d-none')

    inputform.scrollIntoView({
        behavior : 'smooth',
        block : 'start'
    })
}


async function onupdate(){
    try{
        let updateId = localStorage.getItem('EditId')
        let updateObj ={
            name : name.value,
            email : email.value,
            body : body.value,
            postId : postId.value,
            id : updateId
        }
        let putUrl = `${Base_url}/comments/${updateId}.json`
        let data = await makeApicall(putUrl,'PUT',updateObj)
        updateOnUi(data)
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

function updateOnUi(res){
    let div = document.getElementById(res.id)

    div.innerHTML = ` <div class="card h-100">
                            <div class="card-body">
                                <h4 data-toggle="tooltip" data-placement="top" title="${res.name}">Name : ${res.name}</h4>
                                <strong>PostId : ${res.postId}</strong>
                                <h6 class="mt-3">Email : ${res.email}</h6>
                                <p class="mt-3">Comment : ${res.body}</p>
                            </div>
                            <div class="card-footer d-flex justify-content-between">
                                <button class="btn btn-primary btn-sm"
                                    onclick="onedit(this)">
                                    Edit
                                </button>
                                <button class="btn btn-danger btn-sm"
                                    onclick="onremove(this)">
                                    Remove
                                </button>
                            </div>
                        </div>`

    inputform.reset()
    addComment.classList.remove('d-none')
    updateComment.classList.add('d-none')
    tooltip()
    snackbar(`The Comment With Id ${res.id} is Updated Successfully`,'success')
    div.scrollIntoView({
        behavior : 'smooth',
        block : 'center'
    })
    div.classList.add('highlight')
    setTimeout(() => {
        div.classList.remove('highlight')
    }, 4000);
}


async function onremove(ele){
    try{
        let removeId = ele.closest('.col-md-4').id

        let confirm = await getconfirmation(`Are You Sure You Want To Remove Comment With Id ${removeId} ?`)

        if(confirm.isConfirmed){
            let removeUrl = `${Base_url}/comments/${removeId}.json`
            let data = await makeApicall(removeUrl,'DELETE',null)
            document.getElementById(removeId).remove()
            snackbar(`The Comment with id ${removeId} is Added Successfully`,'success')
        }
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

inputform.addEventListener('submit',onsubmit)
updateComment.addEventListener('click',onupdate)