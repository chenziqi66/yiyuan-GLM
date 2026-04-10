const doctors = {
    '内科': ['张医生', '李医生', '王医生', '赵医生'],
    '外科': ['陈医生', '刘医生', '杨医生'],
    '儿科': ['周医生', '吴医生', '郑医生'],
    '妇产科': ['孙医生', '钱医生', '冯医生'],
    '骨科': ['何医生', '吕医生', '施医生'],
    '眼科': ['张医生', '孔医生', '曹医生'],
    '耳鼻喉科': ['严医生', '华医生', '金医生'],
    '皮肤科': ['魏医生', '陶医生', '姜医生'],
    '口腔科': ['戚医生', '谢医生', '邹医生'],
    '神经内科': ['喻医生', '柏医生', '窦医生']
};

let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
let editingId = null;

document.addEventListener('DOMContentLoaded', function() {
    initDatePicker();
    setupEventListeners();
    renderAppointments();
    updateDoctorOptions();
});

function initDatePicker() {
    const dateInput = document.getElementById('appointmentDate');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
    
    const editDateInput = document.getElementById('editAppointmentDate');
    editDateInput.min = today;
}

function setupEventListeners() {
    document.getElementById('appointmentForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('department').addEventListener('change', updateDoctorOptions);
    document.getElementById('editDepartment').addEventListener('change', updateEditDoctorOptions);
    document.getElementById('searchInput').addEventListener('input', filterAppointments);
    document.getElementById('statusFilter').addEventListener('change', filterAppointments);
    
    document.getElementById('patientName').addEventListener('blur', validateName);
    document.getElementById('phone').addEventListener('blur', validatePhone);
    document.getElementById('idCard').addEventListener('blur', validateIdCard);
    document.getElementById('department').addEventListener('change', validateDepartment);
    document.getElementById('doctor').addEventListener('change', validateDoctor);
    document.getElementById('appointmentDate').addEventListener('change', validateDate);
    document.getElementById('appointmentTime').addEventListener('change', validateTime);
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
            closeEditModal();
        }
    });
}

function updateDoctorOptions() {
    const department = document.getElementById('department').value;
    const doctorSelect = document.getElementById('doctor');
    
    doctorSelect.innerHTML = '<option value="">请选择医生</option>';
    
    if (department && doctors[department]) {
        doctors[department].forEach(doctor => {
            const option = document.createElement('option');
            option.value = doctor;
            option.textContent = doctor;
            doctorSelect.appendChild(option);
        });
    }
}

function updateEditDoctorOptions() {
    const department = document.getElementById('editDepartment').value;
    const doctorSelect = document.getElementById('editDoctor');
    
    doctorSelect.innerHTML = '<option value="">请选择医生</option>';
    
    if (department && doctors[department]) {
        doctors[department].forEach(doctor => {
            const option = document.createElement('option');
            option.value = doctor;
            option.textContent = doctor;
            doctorSelect.appendChild(option);
        });
    }
}

function validateName(input = null) {
    const nameInput = input || document.getElementById('patientName');
    const errorSpan = document.getElementById('patientNameError');
    const value = nameInput.value.trim();
    
    if (!value) {
        showError(nameInput, errorSpan, '请输入患者姓名');
        return false;
    }
    
    if (value.length < 2) {
        showError(nameInput, errorSpan, '姓名至少需要2个字符');
        return false;
    }
    
    if (!/^[\u4e00-\u9fa5a-zA-Z\s]+$/.test(value)) {
        showError(nameInput, errorSpan, '姓名只能包含中文或英文字符');
        return false;
    }
    
    showSuccess(nameInput, errorSpan);
    return true;
}

function validatePhone(input = null) {
    const phoneInput = input || document.getElementById('phone');
    const errorSpan = document.getElementById('phoneError');
    const value = phoneInput.value.trim();
    
    if (!value) {
        showError(phoneInput, errorSpan, '请输入联系电话');
        return false;
    }
    
    if (!/^1[3-9]\d{9}$/.test(value)) {
        showError(phoneInput, errorSpan, '请输入有效的11位手机号码');
        return false;
    }
    
    showSuccess(phoneInput, errorSpan);
    return true;
}

function validateIdCard(input = null) {
    const idCardInput = input || document.getElementById('idCard');
    const errorSpan = document.getElementById('idCardError');
    const value = idCardInput.value.trim();
    
    if (!value) {
        showError(idCardInput, errorSpan, '请输入身份证号码');
        return false;
    }
    
    if (!/^\d{17}[\dXx]$/.test(value)) {
        showError(idCardInput, errorSpan, '请输入有效的18位身份证号码');
        return false;
    }
    
    showSuccess(idCardInput, errorSpan);
    return true;
}

function validateDepartment(select = null) {
    const deptSelect = select || document.getElementById('department');
    const errorSpan = document.getElementById('departmentError');
    
    if (!deptSelect.value) {
        showError(deptSelect, errorSpan, '请选择科室');
        return false;
    }
    
    showSuccess(deptSelect, errorSpan);
    return true;
}

function validateDoctor(select = null) {
    const doctorSelect = select || document.getElementById('doctor');
    const errorSpan = document.getElementById('doctorError');
    
    if (!doctorSelect.value) {
        showError(doctorSelect, errorSpan, '请选择医生');
        return false;
    }
    
    showSuccess(doctorSelect, errorSpan);
    return true;
}

function validateDate(input = null) {
    const dateInput = input || document.getElementById('appointmentDate');
    const errorSpan = document.getElementById('dateError');
    const value = dateInput.value;
    
    if (!value) {
        showError(dateInput, errorSpan, '请选择预约日期');
        return false;
    }
    
    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        showError(dateInput, errorSpan, '预约日期不能早于今天');
        return false;
    }
    
    showSuccess(dateInput, errorSpan);
    return true;
}

function validateTime(select = null) {
    const timeSelect = select || document.getElementById('appointmentTime');
    const errorSpan = document.getElementById('timeError');
    
    if (!timeSelect.value) {
        showError(timeSelect, errorSpan, '请选择预约时段');
        return false;
    }
    
    showSuccess(timeSelect, errorSpan);
    return true;
}

function showError(input, errorSpan, message) {
    input.classList.add('error');
    input.classList.remove('success');
    errorSpan.textContent = message;
    input.setAttribute('aria-invalid', 'true');
}

function showSuccess(input, errorSpan) {
    input.classList.remove('error');
    input.classList.add('success');
    errorSpan.textContent = '';
    input.setAttribute('aria-invalid', 'false');
}

function clearValidation(input, errorSpan) {
    input.classList.remove('error', 'success');
    errorSpan.textContent = '';
    input.removeAttribute('aria-invalid');
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const isValidName = validateName();
    const isValidPhone = validatePhone();
    const isValidIdCard = validateIdCard();
    const isValidDept = validateDepartment();
    const isValidDoctor = validateDoctor();
    const isValidDate = validateDate();
    const isValidTime = validateTime();
    
    if (!isValidName || !isValidPhone || !isValidIdCard || !isValidDept || 
        !isValidDoctor || !isValidDate || !isValidTime) {
        showToast('请检查并修正表单中的错误', 'error');
        return;
    }
    
    const formData = {
        id: Date.now(),
        patientName: document.getElementById('patientName').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        idCard: document.getElementById('idCard').value.trim(),
        department: document.getElementById('department').value,
        doctor: document.getElementById('doctor').value,
        date: document.getElementById('appointmentDate').value,
        time: document.getElementById('appointmentTime').value,
        symptoms: document.getElementById('symptoms').value.trim(),
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    appointments.unshift(formData);
    saveAppointments();
    renderAppointments();
    resetForm();
    showToast('预约成功！请按时就诊', 'success');
}

function resetForm() {
    document.getElementById('appointmentForm').reset();
    initDatePicker();
    updateDoctorOptions();
    
    const inputs = document.querySelectorAll('#appointmentForm .form-input, #appointmentForm .form-select, #appointmentForm .form-textarea');
    inputs.forEach(input => {
        input.classList.remove('error', 'success');
    });
    
    const errorMessages = document.querySelectorAll('#appointmentForm .error-message');
    errorMessages.forEach(span => {
        span.textContent = '';
    });
}

function renderAppointments(filteredAppointments = null) {
    const list = document.getElementById('appointmentsList');
    const data = filteredAppointments || appointments;
    
    if (data.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                </svg>
                <p>暂无预约记录</p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = data.map(apt => createAppointmentCard(apt)).join('');
}

function createAppointmentCard(apt) {
    const statusText = {
        'pending': '待就诊',
        'completed': '已完成',
        'cancelled': '已取消'
    };
    
    const statusIcon = {
        'pending': '<path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>',
        'completed': '<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>',
        'cancelled': '<path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
    };
    
    const formattedDate = formatDate(apt.date);
    
    return `
        <div class="appointment-item" data-id="${apt.id}">
            <div class="appointment-status ${apt.status}">
                <svg class="appointment-status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${statusIcon[apt.status]}
                </svg>
                ${statusText[apt.status]}
            </div>
            <div class="appointment-details">
                <div class="detail-item">
                    <span class="detail-label">患者姓名</span>
                    <span class="detail-value">${apt.patientName}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">联系电话</span>
                    <span class="detail-value">${apt.phone}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">科室</span>
                    <span class="detail-value">${apt.department}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">医生</span>
                    <span class="detail-value">${apt.doctor}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">预约日期</span>
                    <span class="detail-value">${formattedDate}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">预约时段</span>
                    <span class="detail-value">${apt.time}</span>
                </div>
            </div>
            ${apt.status === 'pending' ? `
                <div class="appointment-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editAppointment(${apt.id})" aria-label="修改预约">
                        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                        修改
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="cancelAppointment(${apt.id})" aria-label="取消预约">
                        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                        取消
                    </button>
                </div>
            ` : ''}
        </div>
    `;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[date.getDay()];
    return `${year}-${month}-${day} ${weekDay}`;
}

function filterAppointments() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    const statusFilter = document.getElementById('statusFilter').value;
    
    let filtered = appointments;
    
    if (searchTerm) {
        filtered = filtered.filter(apt => 
            apt.patientName.toLowerCase().includes(searchTerm) ||
            apt.phone.includes(searchTerm) ||
            apt.department.toLowerCase().includes(searchTerm) ||
            apt.doctor.toLowerCase().includes(searchTerm)
        );
    }
    
    if (statusFilter !== 'all') {
        filtered = filtered.filter(apt => apt.status === statusFilter);
    }
    
    renderAppointments(filtered);
}

function editAppointment(id) {
    const apt = appointments.find(a => a.id === id);
    if (!apt) return;
    
    editingId = id;
    
    document.getElementById('editId').value = id;
    document.getElementById('editPatientName').value = apt.patientName;
    document.getElementById('editPhone').value = apt.phone;
    document.getElementById('editDepartment').value = apt.department;
    
    updateEditDoctorOptions();
    
    setTimeout(() => {
        document.getElementById('editDoctor').value = apt.doctor;
    }, 0);
    
    document.getElementById('editAppointmentDate').value = apt.date;
    document.getElementById('editAppointmentTime').value = apt.time;
    document.getElementById('editSymptoms').value = apt.symptoms || '';
    
    openEditModal();
}

function saveEdit() {
    const id = parseInt(document.getElementById('editId').value);
    const aptIndex = appointments.findIndex(a => a.id === id);
    
    if (aptIndex === -1) return;
    
    const patientName = document.getElementById('editPatientName').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    const department = document.getElementById('editDepartment').value;
    const doctor = document.getElementById('editDoctor').value;
    const date = document.getElementById('editAppointmentDate').value;
    const time = document.getElementById('editAppointmentTime').value;
    const symptoms = document.getElementById('editSymptoms').value.trim();
    
    if (!patientName || !phone || !department || !doctor || !date || !time) {
        showToast('请填写所有必填项', 'error');
        return;
    }
    
    if (!/^1[3-9]\d{9}$/.test(phone)) {
        showToast('请输入有效的手机号码', 'error');
        return;
    }
    
    appointments[aptIndex] = {
        ...appointments[aptIndex],
        patientName,
        phone,
        department,
        doctor,
        date,
        time,
        symptoms
    };
    
    saveAppointments();
    renderAppointments();
    closeEditModal();
    showToast('预约修改成功', 'success');
}

function cancelAppointment(id) {
    showModal('确认取消', '确定要取消这个预约吗？取消后将无法恢复。', () => {
        const aptIndex = appointments.findIndex(a => a.id === id);
        if (aptIndex !== -1) {
            appointments[aptIndex].status = 'cancelled';
            saveAppointments();
            renderAppointments();
            showToast('预约已取消', 'warning');
        }
    });
}

function saveAppointments() {
    localStorage.setItem('appointments', JSON.stringify(appointments));
}

function showModal(title, message, onConfirm) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const confirmBtn = document.getElementById('modalConfirm');
    
    modalTitle.textContent = title;
    modalBody.innerHTML = `<p>${message}</p>`;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    
    newConfirmBtn.addEventListener('click', () => {
        closeModal();
        if (onConfirm) onConfirm();
    });
    
    newConfirmBtn.focus();
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function openEditModal() {
    const modal = document.getElementById('editModal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    document.getElementById('editPatientName').focus();
}

function closeEditModal() {
    const modal = document.getElementById('editModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
    editingId = null;
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toast.className = 'toast';
    toast.classList.add(type);
    toastMessage.textContent = message;
    toast.classList.add('active');
    
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}
