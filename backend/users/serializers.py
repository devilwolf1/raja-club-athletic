from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Adds `role` (president | staff | coach) to JWT claims and login JSON."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.jwt_role()
        token["username"] = user.username
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data["role"] = self.user.jwt_role()
        data["username"] = self.user.username
        data["db_role"] = self.user.role
        return data
