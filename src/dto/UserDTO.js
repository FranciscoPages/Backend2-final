class UserDTO {
    constructor(user) {
        this.id = user._id || user.id; 
        this.email = user.email;
        this.first_name = user.first_name;
        this.last_name = user.last_name;
        this.role = user.role;
        this.full_name = `${user.first_name} ${user.last_name}`;
        
    }
}

module.exports = UserDTO;